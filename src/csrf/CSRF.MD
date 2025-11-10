### Pengertian CSRF (Cross-Site Request Forgery):

CSRF adalah serangan dimana penyerang memaksa user yang terautentikasi untuk melakukan aksi yang tidak diinginkan pada web application.

## Contoh Serangan CSRF:

<!-- Penyerang buat website jahat -->
<img src="https://bank.com/transfer?to=attacker&amount=1000" width="0" height="0">

# Jika user sudah login ke bank.com dan membuka website jahat ini, transfer akan terjadi tanpa sepengetahuan user.

### Bagaimana CSRF Protection Bekerja?

## 1. Double Submit Cookie Pattern:

- Server generate unique token (csrfToken)
- Token disimpan di cookie (httpOnly) dan dikirim ke client
- Client harus include token di header untuk setiap request non-GET
- Server membandingkan token dari cookie dan header

## 2. Flow CSRF Protection:

Frontend (GET /csrf-token) → Backend
Backend → Token di cookie + response body
Frontend (POST/DELETE) → Token di header + cookie otomatis
Backend → Compare token dari header vs cookie
