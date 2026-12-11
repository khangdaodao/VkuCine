# Sơ đồ Thực thể Liên kết (ERD) — Hệ thống Đặt vé Xem phim VkuCine

Tài liệu này mô tả thiết kế Cơ sở dữ liệu quan hệ (PostgreSQL 17) gồm **13 bảng** của hệ thống **VkuCine**, phục vụ bài tập nhóm môn **Phân tích và Thiết kế Hệ thống**.

## 1. Sơ đồ ERD (Mermaid)

```mermaid
erDiagram
    profiles {
        uuid id PK
        text email UK
        text full_name
        text phone
        text role "customer | admin"
        boolean is_active
        timestamptz created_at
    }

    movies {
        bigint id PK
        text slug UK
        text title
        text original_title
        text synopsis
        text[] genres
        text director
        text cast_members
        integer duration_minutes
        date release_date
        text age_rating "P | K | T13 | T16 | T18"
        text language
        text poster_url
        text trailer_url
        numeric rating
        text status "now_showing | coming_soon | ended"
    }

    cinemas {
        bigint id PK
        text name
        text slug UK
        text city
        text address
        text phone
        boolean is_active
    }

    auditoriums {
        bigint id PK
        bigint cinema_id FK
        text name
        text screen_type "2D | 3D | IMAX | 4DX"
        integer total_rows
        integer seats_per_row
        boolean is_active
    }

    seats {
        bigint id PK
        bigint auditorium_id FK
        text row_label
        integer seat_number
        text seat_code
        text seat_type "standard | vip | couple"
        integer price_modifier
        boolean is_active
    }

    showtimes {
        bigint id PK
        bigint movie_id FK
        bigint auditorium_id FK
        timestamptz start_time
        timestamptz end_time
        text format
        integer base_price
        text status "scheduled | cancelled | completed"
    }

    combos {
        bigint id PK
        text name
        text description
        integer price
        boolean is_active
    }

    vouchers {
        bigint id PK
        text code UK
        text discount_type "percent | fixed"
        integer discount_value
        integer min_order_amount
        integer max_discount_amount
        integer usage_limit
        integer used_count
        timestamptz valid_from
        timestamptz valid_until
        boolean is_active
    }

    seat_holds {
        bigint id PK
        bigint showtime_id FK
        bigint seat_id FK
        uuid user_id FK
        timestamptz expires_at
    }

    bookings {
        bigint id PK
        text booking_code UK
        uuid user_id FK
        bigint showtime_id FK
        bigint voucher_id FK
        integer seats_subtotal
        integer combos_subtotal
        integer discount_amount
        integer total_amount
        text status "pending | confirmed | cancelled | expired"
        text payment_method "vnpay | momo | qr_banking"
        text payment_status "unpaid | paid | failed | refunded"
        timestamptz expires_at
        timestamptz paid_at
        timestamptz created_at
    }

    booking_seats {
        bigint id PK
        bigint booking_id FK
        bigint showtime_id FK
        bigint seat_id FK
        text seat_code
        text seat_type
        integer unit_price
        boolean is_active
    }

    booking_combos {
        bigint id PK
        bigint booking_id FK
        bigint combo_id FK
        text combo_name
        integer quantity
        integer unit_price
        integer total_price
    }

    payments {
        bigint id PK
        bigint booking_id FK
        text method "vnpay | momo | qr_banking"
        integer amount
        text transaction_ref UK
        text status "initiated | succeeded | failed | refunded"
        timestamptz created_at
    }

    cinemas ||--o{ auditoriums : "gồm"
    auditoriums ||--o{ seats : "chứa"
    movies ||--o{ showtimes : "được chiếu"
    auditoriums ||--o{ showtimes : "tổ chức"
    showtimes ||--o{ seat_holds : "giữ tạm"
    seats ||--o{ seat_holds : "được giữ"
    profiles ||--o{ seat_holds : "thực hiện"
    profiles ||--o{ bookings : "đặt"
    showtimes ||--o{ bookings : "thuộc"
    vouchers ||--o{ bookings : "áp dụng"
    bookings ||--o{ booking_seats : "gồm ghế"
    seats ||--o{ booking_seats : "đã bán"
    showtimes ||--o{ booking_seats : "của suất"
    bookings ||--o{ booking_combos : "kèm"
    combos ||--o{ booking_combos : "tham chiếu"
    bookings ||--o{ payments : "thanh toán"
```

## 2. Ràng buộc Toàn vẹn & Chống Tranh chấp Nghiệp vụ

1. **Chống trùng lịch chiếu trong cùng phòng (`showtimes_no_overlap`)**:
   - Sử dụng PostgreSQL `btree_gist` Exclusion Constraint: `EXCLUDE USING gist (auditorium_id WITH =, tstzrange(start_time, end_time) WITH &&) WHERE (status = 'scheduled')`.
   - Thời gian kết thúc tự động cộng thêm **15 phút dọn phòng** sau thời lượng phim.
2. **Chống bán trùng ghế (`booking_seats_active_unique_idx`)**:
   - Sử dụng Partial Unique Index trên `(showtime_id, seat_id) WHERE is_active = true`.
   - Khi đơn hết hạn (`expired`) hoặc bị hủy (`cancelled`), cột `is_active` chuyển về `false` để tự động giải phóng ghế cho khách hàng khác mà vẫn giữ được lịch sử giao dịch.
3. **Giữ ghế tạm thời (`seat_holds`)**:
   - Unique trên `(showtime_id, seat_id)`. Trong hàm RPC `hold_seats`, các dòng ghế được khóa theo thứ tự `ORDER BY id FOR UPDATE` để chống deadlock khi 2 người dùng chọn trùng một nhóm ghế cùng lúc.
4. **Snapshot giá tại thời điểm mua**:
   - `booking_seats.unit_price` và `booking_combos.unit_price` lưu lại đơn giá thực tế lúc đặt, đảm bảo việc Admin cập nhật giá vé/combo về sau không làm sai lệch doanh thu quá khứ.
