# Kiến trúc Hệ thống — VkuCine

## 1. Tổng quan Kiến trúc

Hệ thống **VkuCine** được thiết kế theo mô hình **3 tầng hiện đại trên Next.js App Router + Supabase**:

```mermaid
flowchart LR
    subgraph Client["Tầng Trình bày (Browser / React 19)"]
        CustomerUI["Phân hệ Khách hàng<br/>(Trang chủ, Lịch chiếu, Chọn ghế, Thanh toán, Vé QR)"]
        AdminUI["Phân hệ Quản trị<br/>(Dashboard Recharts, CRUD Phim/Rạp/Suất, Seat Editor)"]
        Sync["Cơ chế Đồng bộ<br/>(LocalStorage Cross-tab / Supabase Realtime)"]
    end

    subgraph Server["Tầng Ứng dụng (Next.js App Router)"]
        Proxy["proxy.ts<br/>(Kiểm tra phiên & bảo vệ route)"]
        SSR["Server Components & Actions"]
    end

    subgraph Data["Tầng Dữ liệu (Supabase PostgreSQL 17)"]
        Auth["Supabase Auth"]
        PG["PostgreSQL + RLS + Exclusion Constraints + Atomic RPCs"]
    end

    CustomerUI --> Proxy --> SSR --> PG
    AdminUI --> Proxy
    Client <--> Sync
    Sync <--> PG
    Client <--> Auth
```

### Chế độ Vận hành Song song (Preview Mode & Supabase Cloud)
- **Chế độ Preview Cục bộ (mặc định khi chưa cấu hình `.env.local`)**: Toàn bộ nghiệp vụ Khách hàng & Quản trị viên chạy mượt mà thông qua `VkuCineProvider` (`src/lib/store/vkucine-store.tsx`) lưu trên `localStorage`, hỗ trợ đồng bộ đa tab qua sự kiện `storage`, thực thi đầy đủ logic giữ ghế 7 phút, chống trùng lịch chiếu và tính giá/voucher.
- **Chế độ Supabase Cloud**: Khi người dùng tạo project Supabase và điền `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` vào `.env.local`, toàn bộ DDL tại `supabase/migrations/0001_initial_schema.sql` và dữ liệu mẫu tại `supabase/seed.sql` sẵn sàng triển khai ngay.

---

## 2. Luồng Giữ ghế & Thanh toán Giả lập (Sequence Diagram)

```mermaid
sequenceDiagram
    actor KH as Khách hàng
    participant UI as Giao diện Đặt vé
    participant Engine as Store / PostgreSQL RPC
    participant RT as Đồng bộ Trạng thái

    KH->>UI: Chọn ghế (tối đa 8 ghế)
    UI->>Engine: holdSeats(showtimeId, seatIds, 7 phút)
    Note over Engine: 1. Dọn ghế giữ & đơn pending quá hạn<br/>2. Kiểm tra ghế chưa bán & chưa bị giữ<br/>3. Tạo bản ghi seat_holds với expires_at
    Engine-->>RT: Phát cập nhật ghế đang giữ
    Engine-->>UI: Bắt đầu đồng hồ đếm ngược 07:00

    KH->>UI: Chọn Combo + Nhập Voucher (VD: VKU20) -> Tiếp tục
    UI->>Engine: createBookingFromHolds(showtimeId, combos, voucher)
    Note over Engine: Tính lại tổng tiền & giảm giá phía Server<br/>Tạo bookings (pending) + booking_seats (is_active=true)<br/>Xóa seat_holds
    Engine-->>UI: Chuyển sang trang /checkout/[bookingId]

    KH->>UI: Chọn VNPay / MoMo / QR Banking -> Xác nhận thành công
    UI->>Engine: confirmMockPayment(bookingId, 'success')
    Note over Engine: Kiểm tra còn hạn -> status='confirmed', payment_status='paid'<br/>Tăng vouchers.used_count, ghi bảng payments
    Engine-->>UI: Mở Vé điện tử có mã QR (/my-tickets/[bookingCode])
```

---

## 3. Ma trận Phân quyền (RBAC & Row Level Security)

| Tài nguyên / Chức năng | Khách vãng lai (`Guest`) | Khách hàng (`Customer`) | Quản trị viên (`Admin`) |
|---|:---:|:---:|:---:|
| Xem Phim, Rạp, Suất chiếu, Combo, Sơ đồ ghế | ✅ | ✅ | ✅ |
| Giữ ghế, Chọn Combo, Đặt vé & Thanh toán giả lập | 🔒 (Yêu cầu đăng nhập) | ✅ | ✅ |
| Xem & In Vé QR cá nhân (`/my-tickets`) | ❌ | ✅ (Chỉ vé của mình) | ✅ (Toàn bộ hệ thống) |
| Truy cập Dashboard Thống kê (`/admin`) | ❌ | ❌ | ✅ |
| CRUD Phim, Rạp, Phòng chiếu, Sơ đồ ghế | ❌ | ❌ | ✅ |
| Tạo / Hủy Suất chiếu, Combo, Voucher | ❌ | ❌ | ✅ |
| Quản lý Đơn đặt vé & Phân quyền Người dùng | ❌ | ❌ | ✅ |
