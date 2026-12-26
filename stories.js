// Archive metadata, newest first. Each body is a template in news.html. Text pairs are [Georgian, English].
const stories = [
  {
    slug: 'home-value', topic: 'property', date: '2026-12-14',
    image: 'news/sold', preview: ['sold', 1000, 1536],
    title: ['რა ზრდის კერძო სახლის ღირებულებას?', 'What makes a private home worth more?'],
    summary: [
      'ეზოს განლაგება, ბუნებრივი სინათლე და სიმშვიდე — რას აქცევენ ყურადღებას მყიდველები სახლის დათვალიერებისას.',
      'The privacy of the garden and the light in the living room can matter as much as floor area.'
    ]
  },
  {
    slug: 'keys', topic: 'property', date: '2026-12-08',
    image: 'news/keys', preview: ['keys', 560, 1448],
    title: ['გასაღების გადმობარებამდე', 'Before you pick up the keys'],
    summary: ['რა უნდა შეამოწმოთ ბინის ჩაბარების დღეს.', 'A checklist for the day you take possession of your new apartment.']
  },
  {
    slug: 'course', topic: 'business', date: '2026-11-27',
    image: 'news/office', preview: ['office', 600, 1448],
    title: ['ახალი კურსი ბროკერებისთვის', 'A new course for brokers'],
    summary: ['მოლაპარაკების ტექნიკა რეალური გარიგებების მაგალითებზე.', 'Learn how to lead a negotiation using real case studies.']
  },
  {
    slug: 'neighbourhood', topic: 'investment', date: '2026-11-19',
    image: 'img/tbilisi',
    title: ['ერთი უბანი, ორი განსხვავებული ფასი', 'One neighbourhood, two different prices'],
    summary: [
      'რატომ შეიძლება მეზობელ ქუჩებზე მდებარე მსგავსი ბინების ფასები განსხვავდებოდეს?',
      'What separates the asking prices of two similar apartments just a street apart?'
    ]
  },
  {
    slug: 'light', topic: 'property', date: '2026-11-10',
    image: 'img/vera',
    title: ['სინათლე ძველ თბილისურ ბინაში', 'Light in an old Tbilisi apartment'],
    summary: [
      'მაღალი ფანჯრები, აივანი და შიდა ეზო დღის სხვადასხვა მონაკვეთში.',
      'Tall windows, deep balconies and a courtyard that changes with the hour.'
    ]
  },
  {
    slug: 'first-meeting', topic: 'business', date: '2026-11-02',
    image: 'news/portfolio',
    title: ['პირველი შეხვედრა ბროკერთან', 'Your first meeting with a broker'],
    summary: [
      'სამი კითხვა, რომელიც პირველივე შეხვედრაზე დაგვეხმარება ძიების მიმართულების განსაზღვრაში.',
      'Three questions that help narrow down a property search from the very first conversation.'
    ]
  },
  {
    slug: 'street', topic: 'investment', date: '2026-10-21',
    image: 'news/storefront',
    title: ['კომერციული ფართი ქუჩიდან დანახული', 'A commercial space from the street'],
    summary: [
      'როგორ ჩანს შესასვლელი გამვლელის თვალით და როდის იცვლება ქუჩის რიტმი?',
      'Walk past the entrance as a visitor would and see how the street changes throughout the day.'
    ]
  }
];
