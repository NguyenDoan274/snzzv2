export const birthdayConfig = {
  name: "Mỹ Đình",
  age: 19,
  password: "27082007",
  birthday: "27 • 08 • 2026",
  letterAudios: [
    "/audio/music1.mp3",
    "/audio/music2.mp3",
  ],
  fireworksAudio: "/audio/music3.mp3",
  letter: [
    " Hôm nay sinh nhật Mỹ Đình, ",
    "Gửi theo mây trắng chút tình thân thương. ",
    "Chúc cho vạn nẻo đường trường, ",
    "Bình an soi bước, yêu thương theo cùng. ",
    ".",
    "Mai sau dẫu có muôn trùng, ",
"Trái tim vẫn giữ một vùng nắng trong." ,
"Ước mơ xanh tựa dòng sông, ",
"Ngày thêm rực rỡ, đêm hong dịu dàng. ",
".",
"Chúc Đình nhan sắc đoan trang, ",
"Tuổi thêm trí tuệ, lòng càng thảnh thơi. ",
"Xuân đời còn mãi xanh tươi, ",
"Mỗi năm sinh nhật, nụ cười nở hoa.",
"♡",
  ],
  finalMessage: "Chúc Đình một tuổi mới tràn đầy yêu thương và hạnh phúc!",
} as const;

export type BirthdayConfig = typeof birthdayConfig;
