// Preview cards and their original slugs. All open one sample post. Text pairs are [Georgian, English].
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
  },
  {
    slug: 'seasonal-rent', topic: 'investment', date: '2026-10-14',
    image: 'img/house',
    title: ['აგარაკის სეზონური გაქირავება', 'Renting out a holiday home'],
    summary: [
      'რას ცვლის გათბობა და ზამთარში მისასვლელი გზა კოჯრის აგარაკის შერჩევისას?',
      'How heating and winter access affect the choice of a rental home in Kojori.'
    ]
  },
  {
    slug: 'broker-notes', topic: 'business', date: '2026-10-06',
    image: 'img/learn',
    title: ['ბროკერის ჩანაწერები', 'A broker’s notebook'],
    summary: [
      'რას ვინიშნავ დათვალიერების შემდეგ და როგორ ვიყენებ ამ ჩანაწერებს მომდევნო სახლის შესარჩევად.',
      'What I write down after a viewing and how those notes guide the next visit.'
    ]
  },
  {
    slug: 'renovation-cost', topic: 'investment', date: '2026-09-28',
    image: 'img/renovation',
    title: ['ბინა რემონტით თუ სარემონტო?', 'Renovated or ready for a remodel?'],
    summary: [
      'როგორ შევადაროთ ორი ბინის ფასი, როცა ერთში ხვალვე შეგვიძლია გადასვლა?',
      'How do you compare prices when only one of the two apartments is ready to move into?'
    ]
  },
  {
    slug: 'terrace-photos', topic: 'business', date: '2026-09-19',
    image: 'img/terrace',
    title: ['როგორ გადავიღოთ ტერასა?', 'Photographing a terrace'],
    summary: [
      'საიდან ჩანს ერთ კადრში ტერასის ზომაც და ქალაქის ხედიც?',
      'Finding the angle that shows the space on the terrace as well as the view beyond it.'
    ]
  },
  {
    slug: 'parking-space', topic: 'investment', date: '2026-09-10',
    image: 'img/city',
    title: ['პარკინგის ფასი ვაკეში', 'The price of parking in Vake'],
    summary: [
      'რა უნდა გავითვალისწინოთ, როცა პარკინგის ადგილი ბინისგან ცალკე იყიდება?',
      'What to consider when a parking space is sold separately from the apartment.'
    ]
  },
  {
    slug: 'open-house', topic: 'business', date: '2026-09-02',
    image: 'img/villa',
    title: ['ღია კარის დღე ლისზე', 'An open house by Lisi Lake'],
    summary: [
      'როგორ ვამზადებთ სახლს სტუმრებისთვის და რატომ ვიწყებთ დათვალიერებას ეზოდან.',
      'How we prepare a house for visitors and why the tour starts in the garden.'
    ]
  },
  {
    slug: 'rental-costs', topic: 'investment', date: '2026-08-24',
    image: 'img/investment',
    title: ['ბინის გაქირავების ხარჯები', 'The costs of renting out an apartment'],
    summary: [
      'მოვლა, ავეჯის განახლება და დრო, როცა ბინა ცარიელია.',
      'Allowing for maintenance, furniture replacement and the time between tenants.'
    ]
  },
  {
    slug: 'viewing-time', topic: 'business', date: '2026-08-15',
    image: 'news/daylight',
    title: ['როდის ვაჩვენოთ ბინა მყიდველს?', 'When should you schedule a viewing?'],
    summary: [
      'რატომ ვგეგმავთ მეორე შეხვედრას დღის სხვა მონაკვეთში.',
      'Why we arrange the second visit at a different time of day.'
    ]
  }
];
