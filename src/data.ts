import { TriviaQuestion } from './types';

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 1,
    question: 'Thủ đô của Việt Nam là gì?',
    options: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Huế'],
    correctIndex: 0,
  },
  {
    id: 2,
    question: 'Đại dương nào lớn nhất thế giới?',
    options: ['Ấn Độ Dương', 'Đại Tây Dương', 'Thái Bình Dương', 'Bắc Băng Dương'],
    correctIndex: 2,
  },
  {
    id: 3,
    question: 'Hành tinh nào gần Mặt trời nhất?',
    options: ['Sao Kim', 'Sao Thủy', 'Trái Đất', 'Sao Hỏa'],
    correctIndex: 1,
  },
  {
    id: 4,
    question: 'Con vật nào được mệnh danh là chúa tể rừng xanh?',
    options: ['Sư tử', 'Hổ', 'Báo gấm', 'Voi'],
    correctIndex: 0,
  },
  {
    id: 5,
    question: 'Núi nào cao nhất Việt Nam?',
    options: ['Núi Bà Đen', 'Núi Fansipan', 'Núi Tây Côn Lĩnh', 'Mẫu Sơn'],
    correctIndex: 1,
  },
  {
    id: 6,
    question: 'Hồ nước ngọt tự nhiên lớn nhất Việt Nam là hồ nào?',
    options: ['Hồ Gươm', 'Hồ Tây', 'Hồ Ba Bể', 'Hồ Trị An'],
    correctIndex: 2,
  },
  {
    id: 7,
    question: 'Đơn vị tiền tệ chính thức của Nhật Bản là gì?',
    options: ['Won', 'Nhân dân tệ', 'Baht', 'Yên'],
    correctIndex: 3,
  },
  {
    id: 8,
    question: 'Quốc gia nào có diện tích lãnh thổ lớn nhất thế giới?',
    options: ['Trung Quốc', 'Nga', 'Hoa Kỳ', 'Canada'],
    correctIndex: 1,
  },
  {
    id: 9,
    question: 'Ngôn ngữ chính thức của Brazil là gì?',
    options: ['Tiếng Tây Ban Nha', 'Tiếng Anh', 'Tiếng Bồ Đào Nha', 'Tiếng Pháp'],
    correctIndex: 2,
  },
  {
    id: 10,
    question: 'Trái Đất quay một vòng quanh trục của nó mất bao lâu?',
    options: ['24 giờ', '365 ngày', '12 giờ', '30 ngày'],
    correctIndex: 0,
  },
];

// Names list for random finger roulette result messages
export const FINGER_CHALLENGE_NAMES = [
  'Minh Hiếu',
  'Hoàng Nam',
  'Tuấn Anh',
  'Phương Thảo',
  'Quốc Trung',
  'Thị Mai',
  'Khánh Linh',
  'Thế Vinh',
  'Dương Quá',
  'Cô Long',
];

export const FINGER_CHALLENGE_TASKS = [
  'nhận challenge uống 1 ly nước lọc đầy tập trung!',
  'nhận challenge hát một đoạn nhạc vui nhộn!',
  'phải trả lời thật thà 1 câu hỏi từ cả nhóm!',
  'bị phạt làm người rót nước cho cả hội tối nay!',
  'nhận thử thách tạo dáng chụp ảnh tự sướng cute nhất!',
  'nhận thử thách gọi điện cho người thân ngay lập tức!',
  'nhận challenge nhảy theo điệu nhảy hot trend Tik Tok!',
  'phải bao cả nhóm một món ăn vặt nhỏ hoặc trà sữa nhé!',
  'vừa cười liên tục vừa kể một câu chuyện đùa ngắn!',
  'phải làm mặt xấu đáng yêu chụp lại làm kỷ niệm!',
];
