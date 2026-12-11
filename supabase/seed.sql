-- VkuCine Seed Data (Movies, Cinemas, Auditoriums, Seats, Combos, Vouchers)
-- Run after 0001_initial_schema.sql in your Supabase SQL Editor.

insert into public.movies (
  slug, title, original_title, synopsis, genres, director, cast_members,
  duration_minutes, release_date, age_rating, language, poster_url, backdrop_url, trailer_url, rating, status
) values
(
  'dia-dao-mat-troi-trong-bong-toi',
  'Địa Đạo: Mặt Trời Trong Bóng Tối',
  'Tunnel: Sun in the Dark',
  'Lấy bối cảnh vùng đất thép Củ Chi năm 1967, bộ phim khắc họa cuộc chiến sinh tồn kiên cường của đội du kích nhỏ bám trụ trong lòng địa đạo chật hẹp.',
  array['Hành động', 'Lịch sử', 'Chính kịch'],
  'Bùi Thạc Chuyên',
  'Thái Hòa, Quang Tuấn, Hồ Thu Anh, Diễm Hằng Lamoon',
  128, '2026-11-20', 'T16', 'Tiếng Việt - Phụ đề Tiếng Anh',
  '/posters/dia-dao-mat-troi.jpg', '/posters/backdrop-1.svg',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 9.1, 'now_showing'
),
(
  'mai',
  'Mai',
  'Mai',
  'Câu chuyện cảm động về người phụ nữ tên Mai mang nhiều tổn thương quá khứ, tìm thấy ánh sáng tình yêu bên Dương nhưng phải đối diện với định kiến.',
  array['Tâm lý', 'Tình cảm'],
  'Trấn Thành',
  'Phương Anh Đào, Tuấn Trần, Hồng Đào, Uyển Ân',
  131, '2024-02-10', 'T18', 'Tiếng Việt - Phụ đề Tiếng Anh',
  '/posters/mai.jpg', '/posters/backdrop-1.svg',
  'https://www.youtube.com/watch?v=Yz96EBNwMGw', 9.0, 'now_showing'
),
(
  'mat-biec',
  'Mắt Biếc',
  'Dreamy Eyes',
  'Chuyển thể từ tác phẩm của Nguyễn Nhật Ánh, kể về mối tình đơn phương sâu nặng của chàng trai Ngạn dành cho Hà Lan.',
  array['Tình cảm', 'Lãng mạn', 'Chính kịch'],
  'Victor Vũ',
  'Trần Nghĩa, Trúc Anh, Trần Phong, Khánh Vân',
  117, '2019-12-20', 'T13', 'Tiếng Việt - Phụ đề Tiếng Anh',
  '/posters/mat-biec.jpg', '/posters/backdrop-2.svg',
  'https://www.youtube.com/watch?v=ITlQ0oU7tDA', 8.8, 'now_showing'
),
(
  'lat-mat-8-vong-tay-nang',
  'Lật Mặt 8: Vòng Tay Nắng',
  'Face Off 8: Embrace of Sunlight',
  'Hành trình theo đuổi ước mơ âm nhạc đầy chông gai của những người trẻ miền Trung giữa những va chạm thế hệ và sợi dây gắn kết gia đình.',
  array['Tâm lý', 'Gia đình', 'Âm nhạc'],
  'Lý Hải',
  'Đoàn Thế Vinh, Hồng Thu, NSƯT Hữu Châu, Tuyết Thu',
  132, '2026-11-28', 'T13', 'Tiếng Việt',
  '/posters/lat-mat-8.jpg', '/posters/backdrop-2.svg',
  'https://www.youtube.com/watch?v=LXb3EKWsInQ', 8.7, 'now_showing'
),
(
  'venom',
  'Venom',
  'Venom',
  'Phóng viên điều tra Eddie Brock bất ngờ hợp nhất với thực thể cộng sinh ngoài hành tinh Symbiote, sở hữu sức mạnh siêu nhiên đáng sợ.',
  array['Hành động', 'Khoa học viễn tưởng'],
  'Ruben Fleischer',
  'Tom Hardy, Michelle Williams, Riz Ahmed',
  112, '2018-10-05', 'T16', 'Tiếng Anh - Phụ đề Tiếng Việt',
  '/posters/venom.jpg', '/posters/backdrop-3.svg',
  'https://www.youtube.com/watch?v=u9Mv98Gr5pY', 8.6, 'now_showing'
),
(
  'annabelle-comes-home',
  'Annabelle: Ác Quỷ Trở Về',
  'Annabelle Comes Home',
  'Vợ chồng nhà trừ tà Ed và Lorraine Warren nhốt búp bê ma ám Annabelle trong căn phòng cổ vật, nhưng phong ấn vô tình bị phá vỡ trong đêm.',
  array['Kinh dị', 'Giật gân'],
  'Gary Dauberman',
  'Mckenna Grace, Madison Iseman, Vera Farmiga, Patrick Wilson',
  106, '2019-06-26', 'T18', 'Tiếng Anh - Phụ đề Tiếng Việt',
  '/posters/annabelle.jpg', '/posters/backdrop-1.svg',
  'https://www.youtube.com/watch?v=bCxm7cTpBAs', 8.3, 'now_showing'
),
(
  'doraemon-ban-giao-huong-vu-tru',
  'Doraemon: Bản Giao Hưởng Vũ Trụ',
  'Doraemon the Movie: Cosmic Symphony',
  'Nobita cùng nhóm bạn khám phá hành tinh âm nhạc kỳ diệu ngoài vũ trụ và cùng chiến đấu bảo vệ giai điệu hòa bình.',
  array['Hoạt hình', 'Gia đình', 'Phiêu lưu'],
  'Imai Kazuaki',
  'Mizuta Wasabi, Ohara Megumi, Kakazu Yumi',
  112, '2026-12-04', 'P', 'Lồng tiếng & Phụ đề Tiếng Việt',
  '/posters/doraemon-2026.jpg', '/posters/backdrop-3.svg',
  'https://www.youtube.com/watch?v=YE7VzlLtp-4', 8.9, 'now_showing'
),
(
  'chi-chi-em-em-3',
  'Chị Chị Em Em 3',
  'Sister Sister 3',
  'Cuộc đấu trí đầy kịch tính giữa các người đẹp trong giới thượng lưu hào môn, nơi tình thân, tham vọng và những bí mật dần lộ diện.',
  array['Tâm lý', 'Chính kịch', 'Giật gân'],
  'Nguyễn Hữu Hoàng',
  'Will Vũ (Sản xuất), Minh Hằng, Ngọc Trinh, Lãnh Thanh',
  118, '2026-10-30', 'T18', 'Tiếng Việt - Phụ đề Tiếng Anh',
  '/posters/chi-chi-em-em-3.jpg', '/posters/backdrop-2.svg',
  'https://www.youtube.com/watch?v=LXb3EKWsInQ', 8.5, 'now_showing'
),
(
  'bo-gia',
  'Bố Già',
  'Dad, I''m Sorry',
  'Giữa con hẻm nhỏ Sài Gòn ồn ào, ông Ba Sang làm nghề chở hàng thuê luôn hết lòng lo cho gia đình nhưng lại vấp phải khoảng cách thế hệ với cậu con trai Quắn.',
  array['Tâm lý', 'Gia đình', 'Hài'],
  'Vũ Ngọc Đãng & Trấn Thành',
  'Trấn Thành, Tuấn Trần, Ngân Chi, NSND Ngọc Giàu',
  128, '2026-12-24', 'T13', 'Tiếng Việt - Phụ đề Tiếng Anh',
  '/posters/bo-gia.jpg', '/posters/backdrop-2.svg',
  'https://www.youtube.com/watch?v=jluSu8Rw6YE', 9.0, 'coming_soon'
),
(
  'conan-du-anh-cua-doc-nhan',
  'Conan: Dư Ảnh Của Độc Nhãn',
  'Detective Conan: One-Eyed Flashback',
  'Ký ức ngủ vùi suốt 10 năm bất ngờ thức tỉnh tại vùng núi tuyết Nagano, kéo Conan và Mori vào bí ẩn vụ lở tuyết đầy nguy hiểm.',
  array['Hoạt hình', 'Trinh thám'],
  'Katsuya Shigehara',
  'Takayama Minami, Yamazaki Wakana, Koyama Rikiya',
  110, '2026-12-30', 'K', 'Tiếng Nhật - Phụ đề Tiếng Việt',
  '/posters/conan.jpg', '/posters/backdrop-3.svg',
  'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 9.1, 'coming_soon'
)
on conflict (slug) do nothing;

insert into public.cinemas (name, slug, city, address, phone) values
('VkuCine Hòa Quý - Đà Nẵng', 'vkucine-hoa-quy-da-nang', 'Đà Nẵng', '470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng', '0236 3667 111')
on conflict (slug) do nothing;

insert into public.combos (name, description, price) values
('Combo VKU Solo', '1 Bắp vừa + 1 Coca 22oz', 79000),
('Combo Couple', '1 Bắp lớn + 2 Nước ngọt', 139000),
('Combo Family', '2 Bắp lớn + 4 Nước + Snack', 229000),
('Bắp Phô Mai Lớn', 'Bắp lắc phô mai 64oz', 59000),
('Trà Đào Cam Sả', 'Ly lớn 700ml', 45000);

insert into public.vouchers (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, valid_from, valid_until) values
('VKU20', 'Giảm 20% (tối đa 50k) • Đơn từ 100k', 'percent', 20, 100000, 50000, 500, now() - interval '30 days', now() + interval '60 days'),
('STUDENT50', 'Ưu đãi SV VKU: Giảm 50k • Đơn từ 200k', 'fixed', 50000, 200000, null, 300, now() - interval '15 days', now() + interval '90 days'),
('GIAM30K', 'Giảm 30k • Đơn từ 150k', 'fixed', 30000, 150000, null, 200, now() - interval '20 days', now() + interval '45 days'),
('WELCOME15', 'Giảm 15% (tối đa 40k) • Đơn từ 80k', 'percent', 15, 80000, 40000, 1000, now() - interval '60 days', now() + interval '120 days')
on conflict (code) do nothing;
