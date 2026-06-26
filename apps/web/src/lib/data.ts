import type { Parish, FeedPost } from './types';

export const PARISHES: Record<string, Parish> = {
  'st-marys': {
    id: 'st-marys',
    name: "St. Mary's Catholic Church",
    distance: '0.3 mi',
    label: 'Home parish',
    gradient: 'var(--primary), var(--accent-gold)',
    avatar: '⛪',
    founded: 'Est. 1852',
    followers: '1.2K',
    served: '3.4K',
    about: 'A welcoming parish in the heart of downtown, serving the community since 1852. Known for beautiful liturgy and active social justice ministry.',
    tags: ['♿ Accessible', '🧒 Children\'s Liturgy', '🎵 Choir', '🕊️ Confession', '🛐 Adoration', '🍽️ Food Pantry'],
  },
  'st-josephs': {
    id: 'st-josephs',
    name: "St. Joseph's Chapel",
    distance: '1.2 mi',
    label: 'Following',
    gradient: 'var(--secondary), var(--accent-blue)',
    avatar: '⛪',
    founded: 'Est. 1923',
    followers: '890',
    served: '1.8K',
    about: 'A peaceful chapel on the east side with a strong community focus and vibrant youth ministry.',
    tags: ['🧒 Youth Group', '🕊️ Confession', '🍽️ Food Pantry'],
  },
  'cathedral': {
    id: 'cathedral',
    name: 'Cathedral of St. Patrick',
    distance: '2.1 mi',
    label: 'Following',
    gradient: '#059669, #34D399',
    avatar: '⛪',
    founded: 'Est. 1845',
    followers: '2.8K',
    served: '6.2K',
    about: 'The mother church of the diocese, known for magnificent architecture, weekly organ recitals, and a thriving RCIA program.',
    tags: ['♿ Accessible', '🎵 Choir', '🕊️ Confession', '🛐 Adoration', '🎶 Organ'],
  },
};

export const FEED_POSTS: FeedPost[] = [
  {
    id: 'p1', author: "St. Mary's", avatar: '⛪', gradient: 'var(--primary), var(--accent-gold)',
    profile: "parish", profileType: 'parish', profileId: 'st-marys',
    text: 'Fr. Jim\'s homily from this morning — "We are not called to be perfect, but to be faithful." What a beautiful reminder.',
    likes: 24, comments: 3, time: '2 hours ago',
    likedBy: ['Margaret R.', 'Teresa K.', 'David C.', 'Michael S.'],
    commentList: ['So true! That line really stuck with me too.', 'Father always knows what we need to hear 🙏', 'Thank you for sharing this!'],
  },
  {
    id: 'p2', author: 'Margaret R.', avatar: 'MR', gradient: '#E8D5B0, #C9A84C',
    profile: "person-margaret", profileType: 'person', profileId: 'margaret',
    text: 'The flowers at the Lady Shrine this week are in honor of my mother\'s birthday. She loved this parish so much. 💐',
    likes: 31, comments: 5, time: '1 hour ago',
    likedBy: ['Teresa K.', 'David C.', 'Michael S.'],
    commentList: ['What a beautiful tribute! 🌸', 'They look gorgeous this week.', 'Your mother is smiling down.', 'I saw them this morning. Stunning.', 'Happy birthday to your mom ❤️'],
  },
  {
    id: 'p3', author: "St. Mary's Choir", avatar: '🎵', gradient: '#7C3AED, #A78BFA',
    profile: "group-choir", profileType: 'group', profileId: 'choir',
    text: 'Rehearsal tonight at 6:30 for Sunday\'s hymns! We\'re learning "Here I Am, Lord" — all voices welcome, no experience needed.',
    likes: 18, comments: 7, time: '4 hours ago',
    likedBy: ['Margaret R.', 'David C.'],
    commentList: ['I might come check it out!', 'Wish I could make it!', 'One of my favorite hymns', 'See you there!', 'What time does it usually end?', 'About 8 PM usually', 'Perfect, thanks!'],
  },
  {
    id: 'p4', author: 'Cathedral of St. Patrick', avatar: '⛪', gradient: '#059669, #34D399',
    profile: "parish", profileType: 'parish', profileId: 'cathedral',
    text: 'Update: the Cathedral roof repair is ahead of schedule! Masses will continue as normal this weekend. Thank you for your patience. 🙏',
    likes: 41, comments: 8, time: '5 hours ago',
    likedBy: ['Teresa K.', 'Michael S.', 'David C.'],
    commentList: ['Great news! 🎉', 'So glad to hear this!', 'Thanks for the update!', 'Will the scaffolding be gone by Sunday?', 'Yes, all clear by Saturday', 'Wonderful!', 'God is good!', '🙏🙏🙏'],
  },
  {
    id: 'p5', author: 'Teresa K.', avatar: 'TK', gradient: '#DB2777, #F472B6',
    profile: "person-teresa", profileType: 'person', profileId: 'teresa',
    text: 'Still riding the high from last night\'s Adoration. The silence was exactly what I needed. Anyone else been going?',
    likes: 56, comments: 14, time: '6 hours ago',
    likedBy: ['Margaret R.', 'David C.', 'Michael S.'],
    commentList: ['I was there! It was so peaceful.', 'Adoration is my favorite part of the week.', 'First time last night. Definitely coming back.', 'I go every Thursday. Changed my life.', 'Beautiful ❤️', 'The silence really does speak.', 'Yes! It was so powerful.', 'I brought my kids for the first time.', 'How long do you usually stay?', 'About 30 minutes minimum', 'Good to know!', 'Wish they had this at my parish.', 'Come to the Cathedral! We have it weekly.', 'I might just do that!'],
  },
  {
    id: 'p6', author: 'St. Vincent de Paul Society', avatar: '🛐', gradient: '#2563EB, #60A5FA',
    profile: "group-svdp", profileType: 'group', profileId: 'svdp',
    text: 'Canned goods drive this Saturday 9–12! Drop off at the parish hall. Most needed: tuna, peanut butter, pasta. Thank you for your generosity.',
    likes: 89, comments: 22, time: '8 hours ago',
    likedBy: ['Teresa K.', 'David C.', 'Margaret R.', 'Michael S.'],
    commentList: ['Will be there!', 'I can bring a case of tuna 🐟', 'Do you accept monetary donations?', 'Yes! venmo @svdp-stjosephs', 'Perfect! Sending now.', 'We cleared out our pantry this morning!', 'So important. Thanks for organizing!', 'See you Saturday!', 'Can we drop off Friday evening?', 'Message us to arrange!', 'Will do, thanks!', 'This is wonderful.', 'Already signed up to volunteer!', 'Amazing response from everyone!', 'We are so blessed!', 'Let me know if you need more volunteers.', 'Our youth group is coming!', 'Love seeing the community come together.', 'Peanut butter is on my list ✅', 'Great cause!', 'Spreading the word at my office too.', 'God bless SVDP! 🙏'],
  },
  {
    id: 'p7', author: "St. Joseph's Chapel", avatar: '⛪', gradient: 'var(--secondary), var(--accent-blue)',
    profile: "parish", profileType: 'parish', profileId: 'st-josephs',
    text: 'Photos from the parish picnic are here! Over 80 families joined us — what a blessing to see our community together.',
    likes: 67, comments: 12, time: 'Yesterday',
    likedBy: ['Margaret R.', 'Teresa K.', 'David C.', 'Michael S.'],
    commentList: ['It was such a fun day!', 'The food was amazing!', 'Can we do this every month? 😄', 'So many new faces!', 'The games were so fun!', 'We had the best time as a family.', 'Thank you to all the volunteers!', 'When is the next one?', 'Hopefully in September!', 'Marking my calendar!', 'Love our parish family! ❤️', '🙏🙏'],
    hasPhotos: true,
  },
];

export const COMMENT_NAMES = ['Sarah M.', 'David C.', 'Michael S.', 'Margaret R.', 'Teresa K.', 'Joseph P.', 'Anne D.', 'Paul G.', 'Rachel W.', 'Thomas B.', 'Catherine L.', 'James F.', 'Maria S.', 'Peter J.', 'Angela R.', 'Luke H.', 'Elizabeth N.', 'Anthony V.', 'Grace T.', 'Stephen O.', 'Monica Q.', 'Francis X.'];

export const COMMENT_GRADIENTS = ['#E8D5B0,#C9A84C', '#DB2777,#F472B6', '#2563EB,#60A5FA', '#7C3AED,#A78BFA', '#059669,#34D399', 'var(--primary),var(--accent-gold)', 'var(--secondary),var(--accent-blue)'];

export const SCHEDULE_EVENTS = {
  daily: [
    { time: '7:00 AM', title: 'Daily Mass', icon: '✝️', type: 'mass', gradient: 'var(--primary), var(--accent-gold)' },
    { time: '12:10 PM', title: 'Daily Mass', icon: '✝️', type: 'mass', gradient: 'var(--primary), var(--accent-gold)' },
    { time: '5:30 PM', title: 'Daily Mass', icon: '✝️', type: 'mass', gradient: 'var(--primary), var(--accent-gold)', upcoming: true },
    { time: '3:00 – 4:00 PM', title: 'Confession', icon: '🕊️', type: 'confession', gradient: 'var(--secondary), var(--accent-blue)' },
    { time: '9:00 AM – 12:00 PM', title: 'Adoration', icon: '🛐', type: 'adoration', gradient: '#059669, #34D399' },
  ],
  weekly: [
    { day: 'S', name: 'Sunday', events: [{ icon: '✝️', time: '8:00', type: 'mass' }, { icon: '✝️', time: '10:00', type: 'mass' }, { icon: '✝️', time: '5:30', type: 'mass' }, { icon: '🕊️', time: '3–4', type: 'confession' }] },
    { day: 'M', name: 'Monday', events: [{ icon: '✝️', time: '7:00', type: 'mass' }, { icon: '✝️', time: '12:10', type: 'mass' }] },
    { day: 'T', name: 'Tuesday', events: [{ icon: '✝️', time: '7:00', type: 'mass' }, { icon: '✝️', time: '12:10', type: 'mass' }] },
    { day: 'W', name: 'Wednesday', events: [{ icon: '✝️', time: '7:00', type: 'mass' }, { icon: '✝️', time: '12:10', type: 'mass' }] },
    { day: 'T', name: 'Thursday', events: [{ icon: '✝️', time: '7:00', type: 'mass' }, { icon: '✝️', time: '12:10', type: 'mass' }] },
    { day: 'F', name: 'Friday', events: [{ icon: '✝️', time: '7:00', type: 'mass' }, { icon: '✝️', time: '12:10', type: 'mass' }, { icon: '✝️', time: '5:30', type: 'mass' }, { icon: '🕊️', time: '3–4', type: 'confession' }, { icon: '🛐', time: '9–12', type: 'adoration' }], today: true },
    { day: 'S', name: 'Saturday', events: [{ icon: '✝️', time: '8:00', type: 'mass' }, { icon: '✝️', time: '5:00 Vigil', type: 'mass' }] },
  ],
};

export const PARISH_PICKER_ITEMS = [
  { id: 'st-marys', name: "St. Mary's Catholic Church", distance: '0.3 mi', desc: 'Downtown · 5 Masses/week', gradient: 'var(--primary), var(--accent-gold)', primary: true },
  { id: 'st-josephs', name: "St. Joseph's Chapel", distance: '1.2 mi', desc: 'East side · 3 Masses/week', gradient: 'var(--secondary), var(--accent-blue)', primary: false },
  { id: 'cathedral', name: 'Cathedral of St. Patrick', distance: '2.1 mi', desc: 'Midtown · 7 Masses/week', gradient: '#059669, #34D399', primary: false },
];

export const PROFILES: Record<string, { name: string; gradient: string; initials: string; parish: string; memberSince: string; bio: string; posts: number; prayers: number; events: number; recentPosts: string[] }> = {
  'person-margaret': {
    name: 'Margaret R.', gradient: '#E8D5B0, #C9A84C', initials: 'MR', parish: "St. Mary's", memberSince: '2019',
    bio: '"I joined Parish Haven to stay connected with my parish community. I love seeing what others are up to and sharing my faith journey."',
    posts: 42, prayers: 128, events: 7,
    recentPosts: ['The flowers at the Lady Shrine this week are in honor of my mother\'s birthday. She loved this parish so much. 💐', 'Thank you to everyone who joined the rosary last night! It was so special to pray together.'],
  },
  'person-teresa': {
    name: 'Teresa K.', gradient: '#DB2777, #F472B6', initials: 'TK', parish: 'Cathedral of St. Patrick', memberSince: '2024',
    bio: '"I converted to Catholicism last Easter. This app has helped me feel connected to my new parish family."',
    posts: 28, prayers: 92, events: 4,
    recentPosts: ['Still riding the high from last night\'s Adoration. The silence was exactly what I needed.', 'RCIA was beautiful tonight. So grateful for our sponsor program at the Cathedral.'],
  },
  'group-choir': {
    name: "St. Mary's Choir", gradient: '#7C3AED, #A78BFA', initials: '🎵', parish: "St. Mary's", memberSince: '28 members',
    bio: 'The St. Mary\'s Choir leads music at the 10:00 AM Sunday Mass and special liturgies. New members always welcome — no audition required!',
    posts: 46, prayers: 0, events: 0,
    recentPosts: ['Rehearsal tonight at 6:30! All voices welcome.', 'Beautiful Easter Mass music yesterday!'],
  },
  'group-svdp': {
    name: 'St. Vincent de Paul', gradient: '#2563EB, #60A5FA', initials: '🛐', parish: "St. Joseph's", memberSince: '15 members',
    bio: 'We serve the poor and marginalized in our community through direct aid, food drives, and home visits.',
    posts: 23, prayers: 0, events: 0,
    recentPosts: ['Canned goods drive this Saturday 9–12!', 'Thank you to everyone who volunteered last month.'],
  },
};
