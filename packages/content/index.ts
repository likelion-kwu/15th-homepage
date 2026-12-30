import records from './records.json'
export const { curriculum, magazine } = records
import archive from './archive.json'

export const instagram = 'https://www.instagram.com/likelion_kwangwoon/'
export const github = 'https://github.com/likelion-kwu'

export const recruit: {
  schedule: string | null
  eligibility: string | null
  cohort: number
  notice: string
  form: string | null
} = {
  cohort: 15,
  notice:
    '지원 일정과 선발 절차는 확정되는 대로 이곳과 공식 인스타그램에 공개합니다.',
  schedule: null,
  eligibility: null,
  form: null,
}

export const team: { name: string; role: string; photo: string }[] = []
export const gallery: { src: string; caption: string }[] = []
export const tracks = [
  {
    title: 'Planning & Design',
    name: '기획·디자인',
    skills: ['Figma', 'UX Research', 'Prototyping'],
    text: '사용자 인터뷰에서 문제를 찾고, 서비스의 흐름을 설계합니다. 화면을 직접 그려 프로토타입을 만들고 사용자 테스트로 개선합니다.',
  },
  {
    title: 'Frontend',
    name: '프론트엔드',
    skills: ['JavaScript', 'React', 'Git'],
    text: '디자이너의 시안을 브라우저에서 동작하는 화면으로 만듭니다. 버튼을 누를 때의 반응부터 서버에서 받은 데이터를 보여주는 과정까지 구현합니다.',
  },
  {
    title: 'Backend',
    name: '백엔드',
    skills: ['Java', 'Spring Boot', 'AWS'],
    text: '사용자가 남긴 정보를 어떻게 저장하고 불러올지 설계합니다. 데이터베이스와 API를 만들고, 팀원들이 서비스를 쓸 수 있도록 서버를 배포합니다.',
  },
]

export const faq = [
  [
    '개발이 처음이라면 어디서부터 시작하나요?',
    '지난 기수에서는 Git으로 코드를 공유하는 방법과 웹의 동작 원리부터 배웠어요. 기획·디자인은 사용자 조사와 Figma로 시작했어요. 파트 소개에서 각자 맡는 일을 비교해 보세요.',
  ],
  [
    '전공이나 학년에 제한이 있나요?',
    '15기 지원 자격은 모집 공고에서 안내할 예정이에요. 전공, 학년, 휴학 여부에 따른 지원 조건도 공고에서 확인해 주세요.',
  ],
  [
    '팀 프로젝트는 어떻게 진행되나요?',
    '14기 중앙해커톤에서는 네 팀이 한 달 동안 주제를 고르고, 화면과 기능을 설계한 뒤 서비스를 구현했어요. 프로젝트에서 팀별 결과물과 코드를 살펴볼 수 있어요.',
  ],
  [
    '정기 세션은 언제 열리나요?',
    '15기 세션 요일과 시간은 아직 공개되지 않았어요. 모집 공고가 올라오면 지원 전에 참여 가능한 일정을 확인해 주세요.',
  ],
  [
    '모집 관련 질문은 어디로 보내면 되나요?',
    '광운대학교 멋쟁이사자처럼 공식 인스타그램 @likelion_kwangwoon으로 DM을 보내주세요.',
  ],
]

export type Project = Omit<(typeof archive)[number], 'features' | 'tag'> & {
  features?: string[]
  tag?: string
} & { repo?: string }
const teams = [
  ['HEY', '전화 한 통으로 남기는 기록', '그대는그뭐냐그거다'],
  ['Filaby', '매일의 루틴과 함께 성장하는 AI 아바타', '갓생사자'],
  ['BATO', 'AI 기반 글로벌 협업 워크스페이스', '북부대공예티'],
  ['MODI', '개인 맞춤 식단을 추천하는 AI 서비스', '아크크'],
]
export const projects: { year: number; items: Project[] }[] = [
  {
    year: 14,
    items: teams.map(([title, description, team], i) => ({
      title,
      description,
      activity: '중앙해커톤',
      image: '/team' + (i + 1) + '.webp',
      repo: github + '/14th-hackathon-team' + (i + 1) + '-frontend',
      overview:
        '팀 ' +
        team +
        ' · 2026 애니멀 리그\n\n' +
        (i === 2
          ? 'AI를 활용해 경계를 넘어 사람들을 연결하는 LIKELION'
          : 'AI로 일상의 웰니스 문제를 해결하는 AAC') +
        ' 트랙에서 한 달간 만든 프로젝트입니다.',
    })),
  },
  { year: 13, items: archive },
]

export const slugs = ['design', 'frontend', 'backend']
