# SPACE JUMP — Pro Basketball Socks (demo e-commerce)

Landing page + cửa hàng demo cho thương hiệu tất bóng rổ hư cấu **SPACE JUMP**.
React 19 · TypeScript · Vite · Tailwind CSS v4. Không cần backend.

> ⚠️ **Dự án demo.** Thanh toán là giả lập hoàn toàn trên trình duyệt, không có giao dịch thật,
> không dữ liệu nào được gửi đi. Form thẻ chỉ chấp nhận số thẻ test bên dưới.

## Tính năng
- Catalog 6 sản phẩm: lọc theo dòng, sắp xếp, chọn phối màu (minh hoạ SVG đổi màu tức thì), chọn size, xem nhanh
- 3 combo đội bóng, giỏ hàng dạng drawer, **lưu giỏ vào localStorage**
- Mã giảm giá có điều kiện (`SPACEJUMP20`, `BALLER10` tối đa 100K), thanh tiến độ freeship 300K
- Checkout 2 bước có validate (SĐT Việt Nam, email, địa chỉ)
- **Cổng thanh toán giả lập** (`src/lib/payment.ts`): COD · QR chuyển khoản (đếm ngược 10 phút) · thẻ với 3-D Secure OTP
- Accessibility: focus trap trong modal, Esc để đóng, aria cho radio/tab, skip link, `prefers-reduced-motion`
- Font tự host (@fontsource) có subset tiếng Việt — không phụ thuộc Google Fonts / CDN

### Thẻ test
| Số thẻ | Kết quả |
|---|---|
| `4242 4242 4242 4242` | Thành công |
| `4000 0000 0000 3220` | Yêu cầu OTP — nhập `123456` |
| `4000 0000 0000 0002` | Ngân hàng từ chối |
| `4000 0000 0000 9995` | Không đủ số dư |

Hạn bất kỳ trong tương lai, CVC 3 số bất kỳ.

## Chạy local
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build ra dist/
npm run preview
```

## Deploy lên GitHub Pages
1. Tạo repo trên GitHub, rồi:
   ```bash
   git init && git add . && git commit -m "init: space jump store"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` tự build và deploy mỗi lần push lên `main`.
   Trang sẽ ở `https://<user>.github.io/<repo>/`.

`vite.config.ts` dùng `base: './'` nên chạy đúng với bất kỳ tên repo nào, không cần sửa.

## Cấu trúc
```
src/
  data/catalog.ts      # sản phẩm, combo, mã giảm giá, phí ship
  lib/pricing.ts       # tính tiền, validate mã (pure functions)
  lib/payment.ts       # mock payment gateway
  store/store.tsx      # Context + reducer: giỏ hàng, UI state, toast
  components/          # Layout, Sections, Catalog, Combos, CartDrawer, Checkout, SockArt, ui
```

## Tích hợp thanh toán thật
Thay các hàm `chargeCard`, `confirmOtp`, `confirmBankTransfer` trong `src/lib/payment.ts` bằng API backend của bạn
(VNPay / MoMo / Stripe / PayOS…). Không bao giờ xử lý số thẻ thật ở frontend — dùng hosted field hoặc redirect của cổng thanh toán.
