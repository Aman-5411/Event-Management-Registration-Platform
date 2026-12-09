import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Generate password hashes
  const demoOrgPassword = await bcrypt.hash('Demo@1234', 10);
  const adminPassword = await bcrypt.hash('Admin@1234', 10);

  // 1. Create Demo Organization
  const demoOrg = await prisma.organization.upsert({
    where: { email: 'demo@novatech.org' },
    update: {},
    create: {
      name: 'NovaTech Solutions',
      email: 'demo@novatech.org',
      phone: '+1-555-0123',
      passwordHash: demoOrgPassword,
      description: 'Leading technology education and community events organization',
      role: 'ORG',
      isActive: true,
    },
  });
  console.log('✅ Created Demo Organization:', demoOrg.email);

  // 2. Create Admin Account
  const admin = await prisma.organization.upsert({
    where: { email: 'admin@eventcraft.io' },
    update: {},
    create: {
      name: 'Platform Admin',
      email: 'admin@eventcraft.io',
      phone: '+1-555-9999',
      passwordHash: adminPassword,
      description: 'Platform Administrator',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Created Admin Account:', admin.email);

  // 3. Create Published Upcoming Event (NovaTech Summit 2026)
  const upcomingEvent = await prisma.event.upsert({
    where: { slug: 'novatech-summit-2026' },
    update: {},
    create: {
      slug: 'novatech-summit-2026',
      name: 'NovaTech Summit 2026',
      description: 'Join us for the most anticipated technology conference of the year. Connect with industry leaders, explore cutting-edge innovations, and shape the future of technology.',
      category: 'Technology Conference',
      eventDate: new Date('2026-03-15T00:00:00Z'),
      startTime: '09:00',
      endTime: '18:00',
      mode: 'OFFLINE',
      venue: 'Grand Convention Center, 123 Tech Boulevard, San Francisco, CA 94105',
      organizerName: 'NovaTech Solutions',
      contactEmail: 'events@novatech.org',
      contactPhone: '+1-555-0123',
      bannerUrl: '/uploads/banner-summit.jpg',
      logoUrl: '/uploads/logo-novatech.png',
      promoVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      galleryUrls: ['/uploads/gallery1.jpg', '/uploads/gallery2.jpg', '/uploads/gallery3.jpg'],
      maxCapacity: 500,
      regStartDate: new Date('2026-01-01T00:00:00Z'),
      regEndDate: new Date('2026-03-10T23:59:59Z'),
      status: 'PUBLISHED',
      organizationId: demoOrg.id,
      landingConfig: {
        template: 'editorial-classic',
        colors: {
          primary: '#0F5132',
          accent: '#C8553D',
        },
        fonts: {
          heading: 'Plus Jakarta Sans',
          body: 'Inter',
        },
        hero: {
          title: 'NovaTech Summit 2026',
          subtitle: 'Innovate. Connect. Transform.',
          highlights: ['50+ Industry Speakers', '100+ Tech Demos', 'Networking Opportunities'],
        },
        sections: [
          {
            id: 'about',
            type: 'about',
            visible: true,
            order: 0,
            content: {
              heading: 'About the Summit',
              description: 'NovaTech Summit brings together visionaries, developers, and entrepreneurs to explore emerging technologies and drive innovation forward.',
              highlights: [
                'AI & Machine Learning Workshops',
                'Blockchain & Web3 Discussions',
                'Startup Pitch Competition',
                'Exclusive Networking Sessions',
              ],
            },
          },
          {
            id: 'schedule',
            type: 'schedule',
            visible: true,
            order: 1,
            content: {
              heading: 'Event Schedule',
              sessions: [
                { time: '09:00 AM', title: 'Registration & Welcome Coffee', speaker: 'Networking' },
                { time: '10:00 AM', title: 'Keynote: The Future of AI', speaker: 'Dr. Sarah Chen' },
                { time: '11:30 AM', title: 'Panel: Web3 & Decentralization', speaker: 'Industry Experts' },
                { time: '01:00 PM', title: 'Lunch & Networking', speaker: 'All Attendees' },
                { time: '02:30 PM', title: 'Workshop: Building Scalable Systems', speaker: 'Michael Rodriguez' },
                { time: '04:00 PM', title: 'Startup Pitch Competition', speaker: 'Selected Startups' },
                { time: '06:00 PM', title: 'Closing Remarks & Networking Mixer', speaker: 'NovaTech Team' },
              ],
            },
          },
          {
            id: 'speakers',
            type: 'speakers',
            visible: true,
            order: 2,
            content: {
              heading: 'Featured Speakers',
              speakers: [
                {
                  name: 'Dr. Sarah Chen',
                  title: 'Chief AI Officer, TechCorp',
                  bio: 'Leading AI researcher with 15+ years of experience',
                  photo: '/uploads/speaker1.jpg',
                },
                {
                  name: 'Michael Rodriguez',
                  title: 'CTO, CloudScale',
                  bio: 'Expert in distributed systems and cloud architecture',
                  photo: '/uploads/speaker2.jpg',
                },
                {
                  name: 'Emily Johnson',
                  title: 'Founder, Web3 Ventures',
                  bio: 'Blockchain pioneer and startup mentor',
                  photo: '/uploads/speaker3.jpg',
                },
              ],
            },
          },
          {
            id: 'sponsors',
            type: 'sponsors',
            visible: true,
            order: 3,
            content: {
              heading: 'Our Sponsors',
              sponsors: [
                { name: 'TechCorp', tier: 'Platinum', logo: '/uploads/sponsor1.png' },
                { name: 'CloudScale', tier: 'Gold', logo: '/uploads/sponsor2.png' },
                { name: 'StartupHub', tier: 'Silver', logo: '/uploads/sponsor3.png' },
              ],
            },
          },
          {
            id: 'venue',
            type: 'venue',
            visible: true,
            order: 4,
            content: {
              heading: 'Venue Details',
              address: 'Grand Convention Center, 123 Tech Boulevard, San Francisco, CA 94105',
              directions: 'Easily accessible via BART (Montgomery Station) or by car with ample parking available.',
            },
          },
          {
            id: 'faq',
            type: 'faq',
            visible: true,
            order: 5,
            content: {
              heading: 'Frequently Asked Questions',
              faqs: [
                {
                  question: 'Is registration free?',
                  answer: 'Yes! All ticket categories are completely free. Simply register and secure your spot.',
                },
                {
                  question: 'What should I bring?',
                  answer: 'Bring your ticket confirmation (digital or printed), a valid ID, and your enthusiasm to learn!',
                },
                {
                  question: 'Will food be provided?',
                  answer: 'Yes, lunch and refreshments will be provided throughout the day.',
                },
                {
                  question: 'Can I register on-site?',
                  answer: 'On-site registration is subject to availability. We recommend registering online in advance.',
                },
              ],
            },
          },
          {
            id: 'contact',
            type: 'contact',
            visible: true,
            order: 6,
            content: {
              heading: 'Contact Us',
              organizerName: 'NovaTech Solutions',
              email: 'events@novatech.org',
              phone: '+1-555-0123',
              website: 'https://novatech.org',
            },
          },
        ],
      },
      formSchema: {
        fields: [
          {
            id: 'fullName',
            type: 'short_text',
            label: 'Full Name',
            placeholder: 'Enter your full name',
            required: true,
            validation: { minLength: 2 },
          },
          {
            id: 'email',
            type: 'email',
            label: 'Email Address',
            placeholder: 'your.email@example.com',
            required: true,
          },
          {
            id: 'phone',
            type: 'phone',
            label: 'Phone Number',
            placeholder: '+1-555-0000',
            required: true,
          },
          {
            id: 'organization',
            type: 'short_text',
            label: 'Company/Organization',
            placeholder: 'Your company name',
            required: false,
          },
          {
            id: 'designation',
            type: 'short_text',
            label: 'Designation/Role',
            placeholder: 'e.g., Software Engineer, CEO',
            required: false,
          },
          {
            id: 'interests',
            type: 'checkbox',
            label: 'Topics of Interest',
            required: false,
            options: ['AI & Machine Learning', 'Web3 & Blockchain', 'Cloud Computing', 'Cybersecurity', 'IoT & Edge Computing'],
          },
          {
            id: 'dietaryRestrictions',
            type: 'short_text',
            label: 'Dietary Restrictions',
            placeholder: 'Any allergies or preferences?',
            required: false,
          },
        ],
      },
    },
  });
  console.log('✅ Created Upcoming Event:', upcomingEvent.slug);

  // 4. Create Ticket Categories for Upcoming Event
  const generalTicket = await prisma.ticketCategory.upsert({
    where: { id: 'general-' + upcomingEvent.id },
    update: {},
    create: {
      id: 'general-' + upcomingEvent.id,
      eventId: upcomingEvent.id,
      name: 'General Admission',
      description: 'Standard access to all sessions and networking areas',
      quantity: 300,
      registeredCount: 0,
      sortOrder: 0,
    },
  });

  const studentTicket = await prisma.ticketCategory.upsert({
    where: { id: 'student-' + upcomingEvent.id },
    update: {},
    create: {
      id: 'student-' + upcomingEvent.id,
      eventId: upcomingEvent.id,
      name: 'Student Pass',
      description: 'For students with valid ID',
      quantity: 150,
      registeredCount: 0,
      sortOrder: 1,
    },
  });

  const vipTicket = await prisma.ticketCategory.upsert({
    where: { id: 'vip-' + upcomingEvent.id },
    update: {},
    create: {
      id: 'vip-' + upcomingEvent.id,
      eventId: upcomingEvent.id,
      name: 'VIP Access',
      description: 'Premium seating, exclusive lounge, and speaker meet & greet',
      quantity: 50,
      registeredCount: 0,
      sortOrder: 2,
    },
  });
  console.log('✅ Created 3 Ticket Categories');

  // 5. Create 12 Sample Registrations (distributed over last 7 days)
  const registrationData = [
    { name: 'Alice Johnson', email: 'alice.j@example.com', phone: '+1-555-1001', category: generalTicket.id, daysAgo: 7 },
    { name: 'Bob Smith', email: 'bob.smith@example.com', phone: '+1-555-1002', category: studentTicket.id, daysAgo: 7 },
    { name: 'Carol Davis', email: 'carol.d@example.com', phone: '+1-555-1003', category: vipTicket.id, daysAgo: 6 },
    { name: 'David Lee', email: 'david.lee@example.com', phone: '+1-555-1004', category: generalTicket.id, daysAgo: 6 },
    { name: 'Emma Wilson', email: 'emma.w@example.com', phone: '+1-555-1005', category: studentTicket.id, daysAgo: 5 },
    { name: 'Frank Brown', email: 'frank.b@example.com', phone: '+1-555-1006', category: generalTicket.id, daysAgo: 5 },
    { name: 'Grace Martinez', email: 'grace.m@example.com', phone: '+1-555-1007', category: vipTicket.id, daysAgo: 4 },
    { name: 'Henry Taylor', email: 'henry.t@example.com', phone: '+1-555-1008', category: generalTicket.id, daysAgo: 3 },
    { name: 'Iris Anderson', email: 'iris.a@example.com', phone: '+1-555-1009', category: studentTicket.id, daysAgo: 3 },
    { name: 'Jack Thomas', email: 'jack.t@example.com', phone: '+1-555-1010', category: generalTicket.id, daysAgo: 2 },
    { name: 'Karen White', email: 'karen.w@example.com', phone: '+1-555-1011', category: vipTicket.id, daysAgo: 1 },
    { name: 'Leo Harris', email: 'leo.h@example.com', phone: '+1-555-1012', category: generalTicket.id, daysAgo: 1 },
  ];

  for (const reg of registrationData) {
    const registrationDate = new Date();
    registrationDate.setDate(registrationDate.getDate() - reg.daysAgo);

    await prisma.registration.create({
      data: {
        registrationCode: `EVT-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        participantName: reg.name,
        participantEmail: reg.email,
        participantPhone: reg.phone,
        eventId: upcomingEvent.id,
        ticketCategoryId: reg.category,
        responses: {
          fullName: reg.name,
          email: reg.email,
          phone: reg.phone,
          organization: 'Sample Corp',
          interests: ['AI & Machine Learning'],
        },
        createdAt: registrationDate,
      },
    });

    // Increment registeredCount
    await prisma.ticketCategory.update({
      where: { id: reg.category },
      data: { registeredCount: { increment: 1 } },
    });
  }
  console.log('✅ Created 12 Sample Registrations');

  // 6. Create Past Event
  const pastEvent = await prisma.event.upsert({
    where: { slug: 'winter-code-jam-2025' },
    update: {},
    create: {
      slug: 'winter-code-jam-2025',
      name: 'Winter Code Jam 2025',
      description: 'A 48-hour hackathon bringing together developers to build innovative solutions.',
      category: 'Hackathon',
      eventDate: new Date('2025-12-15T00:00:00Z'),
      startTime: '10:00',
      endTime: '18:00',
      mode: 'OFFLINE',
      venue: 'Innovation Hub, 456 Startup Lane, Austin, TX 78701',
      organizerName: 'NovaTech Solutions',
      contactEmail: 'hackathon@novatech.org',
      contactPhone: '+1-555-0123',
      maxCapacity: 100,
      regStartDate: new Date('2025-11-01T00:00:00Z'),
      regEndDate: new Date('2025-12-10T23:59:59Z'),
      status: 'CLOSED',
      organizationId: demoOrg.id,
      landingConfig: { template: 'editorial-classic', sections: [] },
      formSchema: { fields: [] },
    },
  });
  console.log('✅ Created Past Event:', pastEvent.slug);

  // Create ticket category and 5 registrations for past event
  const pastTicket = await prisma.ticketCategory.create({
    data: {
      eventId: pastEvent.id,
      name: 'Participant',
      description: 'Hackathon participant',
      quantity: 100,
      registeredCount: 5,
      sortOrder: 0,
    },
  });

  for (let i = 1; i <= 5; i++) {
    await prisma.registration.create({
      data: {
        registrationCode: `EVT-2025-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        participantName: `Participant ${i}`,
        participantEmail: `participant${i}@example.com`,
        participantPhone: `+1-555-200${i}`,
        eventId: pastEvent.id,
        ticketCategoryId: pastTicket.id,
        responses: { fullName: `Participant ${i}`, email: `participant${i}@example.com` },
        createdAt: new Date('2025-12-05T00:00:00Z'),
      },
    });
  }
  console.log('✅ Created 5 Registrations for Past Event');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('Organization: demo@novatech.org / Demo@1234');
  console.log('Admin: admin@eventcraft.io / Admin@1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
