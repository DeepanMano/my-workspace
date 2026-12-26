#!/bin/bash
# Installs Maya2 in maya2/, for Ubuntu in WSL. It changes nothing in Ubuntu itself.
set -e
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p maya2/tmp
cd maya2
root="$PWD"
export TMPDIR="$root/tmp" PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
python="$root/.venv/bin/python"

# The code was read at this version. Read it again before using a newer one.
[ -d src ] || git clone -q https://github.com/MayaResearch/maya2-native src
git -C src checkout -q c6b376868e268551d065c4206193e96257bef4a1

[ -d .venv ] || python3 -m venv --without-pip .venv
"$python" -m pip --version > /dev/null 2>&1 || {
    curl -sSf https://bootstrap.pypa.io/get-pip.py -o tmp/get-pip.py
    "$python" tmp/get-pip.py -q
}
"$python" -m pip install -q torch==2.8.0 torchaudio==2.8.0 transformers==5.6.2 \
    "tokenizers>=0.22,<0.23" "numpy>=2.0" "scipy>=1.13" "soundfile>=0.12" \
    speechbrain==1.1.2 "huggingface_hub>=1.0" "safetensors>=0.6" "pyyaml>=6.0" \
    ziglang==0.13.0 --extra-index-url https://download.pytorch.org/whl/cu128

# Maya2 compiles a small part of itself, which needs a C compiler and the Python headers.
if [ ! -d headers ]; then
    package="libpython$("$python" -c 'import sys; print("%d.%d" % sys.version_info[:2])')-dev"
    (cd tmp && apt-get download "$package")
    mkdir headers
    dpkg-deb --fsys-tarfile tmp/"$package"_*.deb | tar -x -C headers ./usr/include
fi
cat > cc.sh <<'C'
#!/bin/sh
here="$(dirname "$(readlink -f "$0")")"
version="$("$here/.venv/bin/python" -c 'import sys; print("%d.%d" % sys.version_info[:2])')"
exec "$here/.venv/bin/python" -m ziglang cc "$@" \
    -I"$here/headers/usr/include/python$version" -I"$here/headers/usr/include"
C
chmod +x cc.sh

"$python" - <<'P'
from huggingface_hub import snapshot_download

snapshot_download("maya-research/maya2-native", local_dir="models/maya2-native",
                  ignore_patterns=["*.mp4", "*.png", "*.wav", "samples/*"])
snapshot_download("kyutai/mimi", local_dir="models/mimi",
                  allow_patterns=["config.json", "model.safetensors", "preprocessor_config.json"])
snapshot_download("speechbrain/spkrec-ecapa-voxceleb", local_dir="models/ecapa",
                  allow_patterns=["embedding_model.ckpt", "hyperparams.yaml"])
P
rm -rf tmp
echo "Maya2 is ready"
