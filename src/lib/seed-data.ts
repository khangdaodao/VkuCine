import type {
  Auditorium,
  Booking,
  BookingCombo,
  BookingSeat,
  Cinema,
  Combo,
  Movie,
  Payment,
  PaymentMethod,
  Profile,
  Seat,
  SeatType,
  Showtime,
  VkuCineState,
  Voucher,
} from "@/types/domain";

export const DEMO_ADMIN_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_CUSTOMER_ID = "00000000-0000-4000-8000-000000000002";

export const STATIC_ANCHOR_DATE = new Date("2026-12-11T09:00:00+07:00");

function addDays(base: Date, days: number, hour = 0, minute = 0): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function generateSeatsForAuditorium(
  auditoriumId: number,
  totalRows: number,
  seatsPerRow: number,
  startSeatId: number
): { seats: Seat[]; nextId: number } {
  const seats: Seat[] = [];
  let id = startSeatId;

  for (let r = 0; r < totalRows; r++) {
    const rowLabel = String.fromCharCode(65 + r);
    const isCoupleRow = r === totalRows - 1;
    const isVipRow = r >= 3 && r < totalRows - 1;

    for (let c = 1; c <= seatsPerRow; c++) {
      let seatType: SeatType = "standard";
      let priceModifier = 0;

      if (isCoupleRow) {
        seatType = "couple";
        priceModifier = 75000;
      } else if (isVipRow) {
        seatType = "vip";
        priceModifier = 25000;
      }

      seats.push({
        id: id++,
        auditorium_id: auditoriumId,
        row_label: rowLabel,
        seat_number: c,
        seat_code: `${rowLabel}${c}`,
        seat_type: seatType,
        price_modifier: priceModifier,
        is_active: true,
      });
    }
  }

  return { seats, nextId: id };
}

export function createSeedState(baseNow: Date = STATIC_ANCHOR_DATE): VkuCineState {
  const profiles: Profile[] = [
    {
      id: DEMO_ADMIN_ID,
      email: "admin@vkucine.vn",
      full_name: "Quản trị viên VkuCine",
      phone: "0905123456",
      role: "admin",
      is_active: true,
      password: "Admin@123",
      created_at: addDays(baseNow, -30, 8, 0).toISOString(),
    },
    {
      id: DEMO_CUSTOMER_ID,
      email: "khachhang@vkucine.vn",
      full_name: "Nguyễn Minh Khang",
      phone: "0912345678",
      role: "customer",
      is_active: true,
      password: "Customer@123",
      created_at: addDays(baseNow, -20, 9, 30).toISOString(),
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      email: "linh.tran@vku.udn.vn",
      full_name: "Trần Thị Mỹ Linh",
      phone: "0934567890",
      role: "customer",
      is_active: true,
      password: "Customer@123",
      created_at: addDays(baseNow, -15, 14, 15).toISOString(),
    },
    {
      id: "00000000-0000-4000-8000-000000000004",
      email: "hoang.le@gmail.com",
      full_name: "Lê Huy Hoàng",
      phone: "0987654321",
      role: "customer",
      is_active: true,
      password: "Customer@123",
      created_at: addDays(baseNow, -12, 11, 0).toISOString(),
    },
    {
      id: "00000000-0000-4000-8000-000000000005",
      email: "anh.pham@gmail.com",
      full_name: "Phạm Ngọc Anh",
      phone: "0971239876",
      role: "customer",
      is_active: true,
      password: "Customer@123",
      created_at: addDays(baseNow, -8, 16, 45).toISOString(),
    },
  ];

  const movies: Movie[] = [
    {
      id: 1,
      slug: "dia-dao-mat-troi-trong-bong-toi",
      title: "Địa Đạo: Mặt Trời Trong Bóng Tối",
      original_title: "Tunnel: Sun in the Dark",
      synopsis:
        "Lấy bối cảnh vùng đất thép Củ Chi năm 1967, bộ phim khắc họa cuộc chiến sinh tồn kiên cường của đội du kích nhỏ bám trụ trong lòng địa đạo chật hẹp.",
      genres: ["Hành động", "Lịch sử", "Chính kịch"],
      director: "Bùi Thạc Chuyên",
      cast_members: "Thái Hòa, Quang Tuấn, Hồ Thu Anh, Nhật Ý",
      duration_minutes: 128,
      release_date: "2025-04-04",
      age_rating: "T16",
      language: "Tiếng Việt - Phụ đề Tiếng Anh",
      poster_url: "/posters/dia-dao-mat-troi.jpg",
      backdrop_url: "/posters/backdrop-1.svg",
      trailer_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      rating: 9.1,
      status: "now_showing",
      created_at: addDays(baseNow, -25, 10, 0).toISOString(),
    },
    {
      id: 9,
      slug: "mai",
      title: "Mai",
      original_title: "Mai",
      synopsis:
        "Câu chuyện cảm động về người phụ nữ tên Mai mang nhiều tổn thương quá khứ, tìm thấy ánh sáng tình yêu bên Dương nhưng phải đối diện với định kiến và thử thách nghiệt ngã.",
      genres: ["Tâm lý", "Tình cảm"],
      director: "Trấn Thành",
      cast_members: "Phương Anh Đào, Tuấn Trần, Hồng Đào, Uyển Ân",
      duration_minutes: 131,
      release_date: "2024-02-10",
      age_rating: "T18",
      language: "Tiếng Việt - Phụ đề Tiếng Anh",
      poster_url: "/posters/mai.jpg",
      backdrop_url: "/posters/backdrop-1.svg",
      trailer_url: "https://www.youtube.com/watch?v=Yz96EBNwMGw",
      rating: 9.0,
      status: "now_showing",
      created_at: addDays(baseNow, -24, 10, 0).toISOString(),
    },
    {
      id: 2,
      slug: "lat-mat-8-vong-tay-nang",
      title: "Lật Mặt 8: Vòng Tay Nắng",
      original_title: "Face Off 8: Embrace of Sunlight",
      synopsis:
        "Hành trình theo đuổi ước mơ âm nhạc đầy chông gai của những người trẻ miền Trung giữa những va chạm thế hệ và sợi dây gắn kết gia đình đầy xúc động.",
      genres: ["Tâm lý", "Gia đình", "Âm nhạc"],
      director: "Lý Hải",
      cast_members: "Đoàn Thế Vinh, Hồng Thu, NSƯT Hữu Châu, Tuyết Thu",
      duration_minutes: 132,
      release_date: "2025-04-30",
      age_rating: "T13",
      language: "Tiếng Việt",
      poster_url: "/posters/lat-mat-8.jpg",
      backdrop_url: "/posters/backdrop-2.svg",
      trailer_url: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      rating: 8.7,
      status: "now_showing",
      created_at: addDays(baseNow, -22, 10, 0).toISOString(),
    },
    {
      id: 10,
      slug: "mat-biec",
      title: "Mắt Biếc",
      original_title: "Dreamy Eyes",
      synopsis:
        "Chuyển thể từ tác phẩm của Nguyễn Nhật Ánh, kể về mối tình đơn phương sâu nặng của chàng trai Ngạn dành cho cô bạn thuở nhỏ Hà Lan có đôi mắt biếc.",
      genres: ["Tình cảm", "Lãng mạn", "Chính kịch"],
      director: "Victor Vũ",
      cast_members: "Trần Nghĩa, Trúc Anh, Trần Phong, Khánh Vân",
      duration_minutes: 117,
      release_date: "2019-12-20",
      age_rating: "T13",
      language: "Tiếng Việt - Phụ đề Tiếng Anh",
      poster_url: "/posters/mat-biec.jpg",
      backdrop_url: "/posters/backdrop-2.svg",
      trailer_url: "https://www.youtube.com/watch?v=ITlQ0oU7tDA",
      rating: 8.8,
      status: "now_showing",
      created_at: addDays(baseNow, -20, 10, 0).toISOString(),
    },
    {
      id: 5,
      slug: "doraemon-ban-giao-huong-vu-tru",
      title: "Doraemon: Chuyến Phiêu Lưu Nam Cực",
      original_title: "Doraemon the Movie: Great Adventure in the Antarctic",
      synopsis:
        "Nobita cùng nhóm bạn khám phá bí ẩn dưới lớp băng Nam Cực vĩnh cửu và sát cánh bảo vệ Trái Đất trước nguy cơ đóng băng toàn cầu.",
      genres: ["Hoạt hình", "Gia đình", "Phiêu lưu"],
      director: "Imai Kazuaki",
      cast_members: "Mizuta Wasabi, Ohara Megumi, Kakazu Yumi",
      duration_minutes: 112,
      release_date: "2026-05-30",
      age_rating: "P",
      language: "Lồng tiếng & Phụ đề Tiếng Việt",
      poster_url: "/posters/doraemon-2026.jpg",
      backdrop_url: "/posters/backdrop-3.svg",
      trailer_url: "https://www.youtube.com/watch?v=YE7VzlLtp-4",
      rating: 8.9,
      status: "now_showing",
      created_at: addDays(baseNow, -14, 10, 0).toISOString(),
    },
    {
      id: 3,
      slug: "venom",
      title: "Venom",
      original_title: "Venom",
      synopsis:
        "Phóng viên điều tra Eddie Brock bất ngờ hợp nhất với thực thể cộng sinh ngoài hành tinh Symbiote, sở hữu sức mạnh siêu nhiên đáng sợ nhưng phải đối mặt với phần bóng tối trong chính mình.",
      genres: ["Hành động", "Khoa học viễn tưởng"],
      director: "Ruben Fleischer",
      cast_members: "Tom Hardy, Michelle Williams, Riz Ahmed",
      duration_minutes: 112,
      release_date: "2018-10-05",
      age_rating: "T16",
      language: "Tiếng Anh - Phụ đề Tiếng Việt",
      poster_url: "/posters/venom.jpg",
      backdrop_url: "/posters/backdrop-3.svg",
      trailer_url: "https://www.youtube.com/watch?v=u9Mv98Gr5pY",
      rating: 8.6,
      status: "now_showing",
      created_at: addDays(baseNow, -18, 10, 0).toISOString(),
    },
    {
      id: 4,
      slug: "annabelle-comes-home",
      title: "Annabelle: Ác Quỷ Trở Về",
      original_title: "Annabelle Comes Home",
      synopsis:
        "Vợ chồng nhà trừ tà Ed và Lorraine Warren nhốt búp bê ma ám Annabelle trong căn phòng cổ vật, nhưng cơn ác mộng bùng phát khi phong ấn vô tình bị phá vỡ trong đêm.",
      genres: ["Kinh dị", "Giật gân"],
      director: "Gary Dauberman",
      cast_members: "Mckenna Grace, Madison Iseman, Vera Farmiga, Patrick Wilson",
      duration_minutes: 106,
      release_date: "2019-06-26",
      age_rating: "T18",
      language: "Tiếng Anh - Phụ đề Tiếng Việt",
      poster_url: "/posters/annabelle.jpg",
      backdrop_url: "/posters/backdrop-1.svg",
      trailer_url: "https://www.youtube.com/watch?v=bCxm7cTpBAs",
      rating: 8.3,
      status: "now_showing",
      created_at: addDays(baseNow, -16, 10, 0).toISOString(),
    },
    {
      id: 6,
      slug: "chi-chi-em-em-3",
      title: "Chị Chị Em Em 3",
      original_title: "Sister Sister 3",
      synopsis:
        "Cuộc đấu trí đầy kịch tính giữa các người đẹp trong giới thượng lưu hào môn, nơi tình thân, tham vọng và những bí mật ẩn giấu dần lộ diện sau lớp vỏ bọc hoàn hảo.",
      genres: ["Tâm lý", "Chính kịch", "Giật gân"],
      director: "Nguyễn Hữu Hoàng",
      cast_members: "Will Vũ (Sản xuất), Minh Hằng, Ngọc Trinh, Lãnh Thanh",
      duration_minutes: 118,
      release_date: "2026-10-30",
      age_rating: "T18",
      language: "Tiếng Việt - Phụ đề Tiếng Anh",
      poster_url: "/posters/chi-chi-em-em-3.jpg",
      backdrop_url: "/posters/backdrop-2.svg",
      trailer_url: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      rating: 8.5,
      status: "now_showing",
      created_at: addDays(baseNow, -10, 10, 0).toISOString(),
    },
    {
      id: 7,
      slug: "avatar-3-lua-va-tro-tan",
      title: "Avatar 3: Lửa Và Tro Tàn",
      original_title: "Avatar: Fire and Ash",
      synopsis:
        "Gia đình Jake Sully chạm trán tộc Người Tro hiếu chiến sống tại vùng núi lửa Pandora, mở ra cuộc xung đột lớn nhất từ trước đến nay trên hành tinh xanh.",
      genres: ["Khoa học viễn tưởng", "Phiêu lưu", "Hành động"],
      director: "James Cameron",
      cast_members: "Sam Worthington, Zoe Saldaña, Sigourney Weaver",
      duration_minutes: 168,
      release_date: "2026-12-24",
      age_rating: "T13",
      language: "Tiếng Anh - Phụ đề Tiếng Việt",
      poster_url: "/posters/avatar-fire-ash.svg",
      backdrop_url: "/posters/backdrop-1.svg",
      trailer_url: "https://www.youtube.com/watch?v=d9MyW72ELq0",
      rating: 9.4,
      status: "coming_soon",
      created_at: addDays(baseNow, -6, 10, 0).toISOString(),
    },
    {
      id: 8,
      slug: "conan-movie-29-mat-ma-hoa-anh-dao",
      title: "Conan Movie 29: Mật Mã Hoa Anh Đào",
      original_title: "Detective Conan: Sakura Cipher",
      synopsis:
        "Một mật mã cổ đại gắn liền với bảo vật hoàng gia tại Kyoto bất ngờ tái xuất, kéo Conan, Kid và lực lượng cảnh sát vào cuộc truy đuổi nghẹt thở.",
      genres: ["Hoạt hình", "Trinh thám"],
      director: "Nagaoka Chika",
      cast_members: "Takayama Minami, Yamaguchi Kappei",
      duration_minutes: 110,
      release_date: "2026-12-30",
      age_rating: "K",
      language: "Tiếng Nhật - Phụ đề Tiếng Việt",
      poster_url: "/posters/conan-movie-29.svg",
      backdrop_url: "/posters/backdrop-3.svg",
      trailer_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      rating: 9.0,
      status: "coming_soon",
      created_at: addDays(baseNow, -4, 10, 0).toISOString(),
    },
  ];

  const cinemas: Cinema[] = [
    {
      id: 1,
      name: "VkuCine Hòa Quý - Đà Nẵng",
      slug: "vkucine-hoa-quy-da-nang",
      city: "Đà Nẵng",
      address: "470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng",
      phone: "0236 3667 111",
      is_active: true,
    },
  ];

  const auditoriums: Auditorium[] = [
    { id: 1, cinema_id: 1, name: "Phòng 01 - IMAX", screen_type: "IMAX", total_rows: 8, seats_per_row: 10, is_active: true },
    { id: 2, cinema_id: 1, name: "Phòng 02 - 2D", screen_type: "2D", total_rows: 8, seats_per_row: 10, is_active: true },
    { id: 3, cinema_id: 1, name: "Phòng 03 - 3D", screen_type: "3D", total_rows: 8, seats_per_row: 10, is_active: true },
    { id: 4, cinema_id: 1, name: "Phòng 04 - 4DX", screen_type: "4DX", total_rows: 8, seats_per_row: 10, is_active: true },
  ];

  let allSeats: Seat[] = [];
  let nextSeatId = 1;
  for (const aud of auditoriums) {
    const res = generateSeatsForAuditorium(aud.id, aud.total_rows, aud.seats_per_row, nextSeatId);
    allSeats = allSeats.concat(res.seats);
    nextSeatId = res.nextId;
  }

  // Generate non-overlapping showtimes across days 0..4 (plus past 7 days for historical bookings)
  const showtimes: Showtime[] = [];
  let showtimeId = 1;
  const movieMap = new Map(movies.map((m) => [m.id, m]));

  // Upcoming showtimes for today (day 0) through day 4
  const slotMatrix: Array<{ movieId: number; audId: number; hour: number; minute: number; format: string; price: number }> = [
    { movieId: 1, audId: 1, hour: 9, minute: 30, format: "IMAX 2D", price: 115000 },
    { movieId: 9, audId: 1, hour: 13, minute: 0, format: "IMAX 2D", price: 120000 },
    { movieId: 3, audId: 1, hour: 16, minute: 30, format: "IMAX 2D", price: 125000 },
    { movieId: 6, audId: 1, hour: 19, minute: 45, format: "IMAX 2D", price: 130000 },

    { movieId: 2, audId: 2, hour: 10, minute: 0, format: "2D Phụ đề", price: 80000 },
    { movieId: 10, audId: 2, hour: 13, minute: 30, format: "2D Phụ đề", price: 85000 },
    { movieId: 9, audId: 2, hour: 16, minute: 45, format: "2D Phụ đề", price: 85000 },
    { movieId: 4, audId: 2, hour: 20, minute: 15, format: "2D Phụ đề", price: 90000 },

    { movieId: 5, audId: 3, hour: 10, minute: 15, format: "3D Lồng tiếng", price: 95000 },
    { movieId: 3, audId: 3, hour: 14, minute: 0, format: "3D Phụ đề", price: 110000 },
    { movieId: 10, audId: 3, hour: 18, minute: 0, format: "3D Phụ đề", price: 105000 },

    { movieId: 1, audId: 4, hour: 10, minute: 30, format: "4DX 2D", price: 125000 },
    { movieId: 2, audId: 4, hour: 14, minute: 15, format: "4DX 2D", price: 120000 },
    { movieId: 9, audId: 4, hour: 19, minute: 30, format: "4DX 2D", price: 130000 },
  ];

  // Note: Include late evening slots on day 0 and full day 1..4 so today ALWAYS has bookable future showtimes
  for (let day = 0; day <= 4; day++) {
    for (const slot of slotMatrix) {
      // Vary movies slightly by day so each day feels organic
      const rotatedMovieId =
        day % 2 === 1 && slot.movieId <= 4
          ? ((slot.movieId % 4) + 1)
          : slot.movieId;
      const movie = movieMap.get(rotatedMovieId)!;
      const start = addDays(baseNow, day, slot.hour, slot.minute);
      const end = new Date(start.getTime() + (movie.duration_minutes + 15) * 60_000);
      showtimes.push({
        id: showtimeId++,
        movie_id: movie.id,
        auditorium_id: slot.audId,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        format: slot.format,
        base_price: slot.price,
        status: "scheduled",
      });
    }
  }

  // Also add 7 past completed showtimes (days -6..0 morning) for rich 7-day analytics
  const pastShowtimeIds: number[] = [];
  for (let d = -6; d <= -1; d++) {
    const movie = movieMap.get(((Math.abs(d) - 1) % 6) + 1)!;
    const audId = ((Math.abs(d) - 1) % 4) + 1;
    const start = addDays(baseNow, d, 19, 0);
    const end = new Date(start.getTime() + (movie.duration_minutes + 15) * 60_000);
    const id = showtimeId++;
    pastShowtimeIds.push(id);
    showtimes.push({
      id,
      movie_id: movie.id,
      auditorium_id: audId,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      format: audId === 1 ? "IMAX 2D" : audId === 4 ? "4DX" : "2D Phụ đề",
      base_price: audId === 1 || audId === 4 ? 120000 : 85000,
      status: "completed",
    });
  }

  const combos: Combo[] = [
    {
      id: 1,
      name: "Combo VKU Solo",
      description: "1 Bắp vừa + 1 Coca 22oz",
      price: 79000,
      image_url: "",
      is_active: true,
    },
    {
      id: 2,
      name: "Combo Couple",
      description: "1 Bắp lớn + 2 Nước ngọt",
      price: 139000,
      image_url: "",
      is_active: true,
    },
    {
      id: 3,
      name: "Combo Family",
      description: "2 Bắp lớn + 4 Nước + Snack",
      price: 229000,
      image_url: "",
      is_active: true,
    },
    {
      id: 4,
      name: "Bắp Phô Mai Lớn",
      description: "Bắp lắc phô mai 64oz",
      price: 59000,
      image_url: "",
      is_active: true,
    },
    {
      id: 5,
      name: "Trà Đào Cam Sả",
      description: "Ly lớn 700ml",
      price: 45000,
      image_url: "",
      is_active: true,
    },
  ];

  const vouchers: Voucher[] = [
    {
      id: 1,
      code: "VKU20",
      description: "Giảm 20% (tối đa 50k) • Đơn từ 100k",
      discount_type: "percent",
      discount_value: 20,
      min_order_amount: 100000,
      max_discount_amount: 50000,
      usage_limit: 500,
      used_count: 14,
      valid_from: addDays(baseNow, -30, 0, 0).toISOString(),
      valid_until: addDays(baseNow, 60, 23, 59).toISOString(),
      is_active: true,
    },
    {
      id: 2,
      code: "STUDENT50",
      description: "Ưu đãi SV VKU: Giảm 50k • Đơn từ 200k",
      discount_type: "fixed",
      discount_value: 50000,
      min_order_amount: 200000,
      max_discount_amount: null,
      usage_limit: 300,
      used_count: 8,
      valid_from: addDays(baseNow, -15, 0, 0).toISOString(),
      valid_until: addDays(baseNow, 90, 23, 59).toISOString(),
      is_active: true,
    },
    {
      id: 3,
      code: "GIAM30K",
      description: "Giảm 30k • Đơn từ 150k",
      discount_type: "fixed",
      discount_value: 30000,
      min_order_amount: 150000,
      max_discount_amount: null,
      usage_limit: 200,
      used_count: 22,
      valid_from: addDays(baseNow, -20, 0, 0).toISOString(),
      valid_until: addDays(baseNow, 45, 23, 59).toISOString(),
      is_active: true,
    },
    {
      id: 4,
      code: "WELCOME15",
      description: "Giảm 15% (tối đa 40k) • Đơn từ 80k",
      discount_type: "percent",
      discount_value: 15,
      min_order_amount: 80000,
      max_discount_amount: 40000,
      usage_limit: 1000,
      used_count: 35,
      valid_from: addDays(baseNow, -60, 0, 0).toISOString(),
      valid_until: addDays(baseNow, 120, 23, 59).toISOString(),
      is_active: true,
    },
  ];

  // Seed historical confirmed bookings (for analytics & customer ticket history) + occupied seats on today's showtimes
  const bookings: Booking[] = [];
  const bookingSeats: BookingSeat[] = [];
  const bookingCombos: BookingCombo[] = [];
  const payments: Payment[] = [];

  let bId = 1;
  let bsId = 1;
  let bcId = 1;
  let payId = 1;

  const methods: PaymentMethod[] = ["vnpay", "momo", "qr_banking"];
  const customerIds = [
    DEMO_CUSTOMER_ID,
    "00000000-0000-4000-8000-000000000003",
    "00000000-0000-4000-8000-000000000004",
    "00000000-0000-4000-8000-000000000005",
  ];

  // Create 15 historical bookings across past 6 days
  for (let i = 0; i < 15; i++) {
    const stId = pastShowtimeIds[i % pastShowtimeIds.length];
    const st = showtimes.find((s) => s.id === stId)!;
    const audSeats = allSeats.filter((s) => s.auditorium_id === st.auditorium_id);
    const seatOffset = (i * 3) % (audSeats.length - 4);
    const chosenSeats = audSeats.slice(seatOffset, seatOffset + (i % 3 === 0 ? 3 : 2));
    const userId = customerIds[i % customerIds.length];
    const method = methods[i % methods.length];
    const combo = i % 2 === 0 ? combos[i % 3] : null;

    const seatsSubtotal = chosenSeats.reduce((acc, s) => acc + st.base_price + s.price_modifier, 0);
    const combosSubtotal = combo ? combo.price : 0;
    const discountAmount = i % 4 === 0 ? 30000 : 0;
    const totalAmount = Math.max(0, seatsSubtotal + combosSubtotal - discountAmount);

    const paidDate = new Date(new Date(st.start_time).getTime() - (2 + (i % 5)) * 3600_000);
    const code = `VKU-${paidDate.toISOString().slice(0, 10).replace(/-/g, "")}-${String(1000 + i)}`;

    const curBookingId = bId++;
    bookings.push({
      id: curBookingId,
      booking_code: code,
      user_id: userId,
      showtime_id: st.id,
      voucher_id: discountAmount > 0 ? 3 : null,
      seats_subtotal: seatsSubtotal,
      combos_subtotal: combosSubtotal,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      status: "confirmed",
      payment_method: method,
      payment_status: "paid",
      expires_at: null,
      paid_at: paidDate.toISOString(),
      created_at: paidDate.toISOString(),
    });

    for (const seat of chosenSeats) {
      bookingSeats.push({
        id: bsId++,
        booking_id: curBookingId,
        showtime_id: st.id,
        seat_id: seat.id,
        seat_code: seat.seat_code,
        seat_type: seat.seat_type,
        unit_price: st.base_price + seat.price_modifier,
        is_active: true,
      });
    }

    if (combo) {
      bookingCombos.push({
        id: bcId++,
        booking_id: curBookingId,
        combo_id: combo.id,
        combo_name: combo.name,
        quantity: 1,
        unit_price: combo.price,
        total_price: combo.price,
      });
    }

    payments.push({
      id: payId++,
      booking_id: curBookingId,
      method,
      amount: totalAmount,
      transaction_ref: `TXN-${code}`,
      status: "succeeded",
      created_at: paidDate.toISOString(),
    });
  }

  // Create 3 upcoming bookings for today/tomorrow (including 1 for khachhang@vkucine.vn so /my-tickets is populated immediately, and occupied seats show on seat maps!)
  const upcomingTargets = [
    { showtimeIdx: 2, userId: DEMO_CUSTOMER_ID, seatCodes: ["E5", "E6"], comboIdx: 1 },
    { showtimeIdx: 3, userId: customerIds[2], seatCodes: ["D4", "D5", "D6"], comboIdx: 0 },
    { showtimeIdx: 10, userId: DEMO_CUSTOMER_ID, seatCodes: ["F5", "F6"], comboIdx: 2 },
  ];

  upcomingTargets.forEach((item, idx) => {
    const st = showtimes[item.showtimeIdx];
    if (!st) return;
    const audSeats = allSeats.filter((s) => s.auditorium_id === st.auditorium_id);
    const chosenSeats = audSeats.filter((s) => item.seatCodes.includes(s.seat_code));
    if (chosenSeats.length === 0) return;

    const combo = combos[item.comboIdx];
    const seatsSubtotal = chosenSeats.reduce((acc, s) => acc + st.base_price + s.price_modifier, 0);
    const combosSubtotal = combo ? combo.price : 0;
    const totalAmount = seatsSubtotal + combosSubtotal;
    const paidAt = addDays(baseNow, 0, 8, 15 + idx * 10);
    const code = `VKU-${paidAt.toISOString().slice(0, 10).replace(/-/g, "")}-${8801 + idx}`;

    const curBookingId = bId++;
    bookings.push({
      id: curBookingId,
      booking_code: code,
      user_id: item.userId,
      showtime_id: st.id,
      voucher_id: null,
      seats_subtotal: seatsSubtotal,
      combos_subtotal: combosSubtotal,
      discount_amount: 0,
      total_amount: totalAmount,
      status: "confirmed",
      payment_method: idx % 2 === 0 ? "vnpay" : "momo",
      payment_status: "paid",
      expires_at: null,
      paid_at: paidAt.toISOString(),
      created_at: paidAt.toISOString(),
    });

    for (const seat of chosenSeats) {
      bookingSeats.push({
        id: bsId++,
        booking_id: curBookingId,
        showtime_id: st.id,
        seat_id: seat.id,
        seat_code: seat.seat_code,
        seat_type: seat.seat_type,
        unit_price: st.base_price + seat.price_modifier,
        is_active: true,
      });
    }

    if (combo) {
      bookingCombos.push({
        id: bcId++,
        booking_id: curBookingId,
        combo_id: combo.id,
        combo_name: combo.name,
        quantity: 1,
        unit_price: combo.price,
        total_price: combo.price,
      });
    }

    payments.push({
      id: payId++,
      booking_id: curBookingId,
      method: idx % 2 === 0 ? "vnpay" : "momo",
      amount: totalAmount,
      transaction_ref: `TXN-${code}`,
      status: "succeeded",
      created_at: paidAt.toISOString(),
    });
  });

  return {
    profiles,
    movies,
    cinemas,
    auditoriums,
    seats: allSeats,
    showtimes,
    combos,
    vouchers,
    seatHolds: [],
    bookings,
    bookingSeats,
    bookingCombos,
    payments,
    currentUserId: null,
  };
}
