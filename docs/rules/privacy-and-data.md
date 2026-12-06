# Privacy and data

Treat user data as sensitive. Keep secrets, tokens, diary content, and full payment records out of logs. Use environment variables only for configuration and keep secrets out of Git. Review permissions and data flows before introducing analytics, third-party SDKs, or cloud integrations.

## Universal Billing & Inventory

Keep payment-card data out of frontend processing and storage.

## Dear Diary

Journal edits currently live in client memory and reset on reload. Keep diary content out of analytics, URLs, and server-rendered output.

When implementing planned persistence or sync, use the Web Crypto API for cryptographic operations. Encrypt sensitive content before storing it in IndexedDB. IndexedDB provides durable storage, and confidentiality depends on encryption and key handling. Keep encryption keys out of logs, URLs, committed files, and ordinary localStorage. Make cloud sync explicitly opt-in and preserve user ownership and portability. See the [product data boundaries](../../products/dear-diary/docs/PRODUCT-CONTEXT.md).
