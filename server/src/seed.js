/**
 * Demo data for Campus360.
 *   npm run seed            -> seeds only if the database has no users
 *   npm run seed -- --reset -> WIPES all Campus360 collections, then seeds
 *
 * Every demo account uses the password: password123
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
const Facility = require('./models/Facility');
const ServiceRequest = require('./models/ServiceRequest');
const Booking = require('./models/Booking');
const Notice = require('./models/Notice');
const LostFound = require('./models/LostFound');
const Notification = require('./models/Notification');
const { SLA_HOURS } = require('./config/constants');

const DEMO_PASSWORD = 'password123';
const HOUR = 60 * 60 * 1000;
const ago = (h) => new Date(Date.now() - h * HOUR);
const dateStr = (offsetDays) => {
  const d = new Date(Date.now() + offsetDays * 24 * HOUR);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function seed({ reset = false, quiet = false } = {}) {
  const log = (...a) => !quiet && console.log(...a);

  if (reset) {
    await Promise.all([User, Department, Facility, ServiceRequest, Booking, Notice, LostFound, Notification].map((M) => M.deleteMany({})));
    log('[seed] collections cleared');
  } else if (await User.exists({})) {
    log('[seed] database already has users - skipping (use --reset to wipe and reseed)');
    return;
  }

  // ---- Departments ----
  const [maintenance, it, hostel, mess, general, cse, mgmt] = await Department.create([
    { name: 'Maintenance', type: 'service', categories: ['electrical', 'plumbing', 'maintenance'] },
    { name: 'IT Services', type: 'service', categories: ['it'] },
    { name: 'Hostel Office', type: 'service', categories: ['hostel'] },
    { name: 'Mess Committee', type: 'service', categories: ['mess'] },
    { name: 'General Administration', type: 'service', categories: ['other'] },
    { name: 'Computer Science', type: 'academic' },
    { name: 'Management Studies', type: 'academic' },
  ]);

  // ---- Users (create one by one so passwords are hashed) ----
  const mk = (data) => User.create({ password: DEMO_PASSWORD, ...data });
  const admin = await mk({ name: 'Priya Admin', email: 'admin@campus360.edu', role: 'admin' });
  const ravi = await mk({ name: 'Ravi Kumar', email: 'maintenance@campus360.edu', role: 'staff', department: maintenance._id, phone: '9876500001' });
  const sunil = await mk({ name: 'Sunil Electrician', email: 'electric@campus360.edu', role: 'staff', department: maintenance._id });
  const neha = await mk({ name: 'Neha IT', email: 'it@campus360.edu', role: 'staff', department: it._id });
  const arjun = await mk({ name: 'Arjun Warden', email: 'hostel@campus360.edu', role: 'staff', department: hostel._id });
  const meena = await mk({ name: 'Meena Mess', email: 'mess@campus360.edu', role: 'staff', department: mess._id });
  const gopal = await mk({ name: 'Gopal Office', email: 'office@campus360.edu', role: 'staff', department: general._id });
  const shweta = await mk({ name: 'Shweta Prakash', email: 'faculty@campus360.edu', role: 'faculty', department: cse._id });
  const drVerma = await mk({ name: 'Dr. Rajesh Verma', email: 'verma@campus360.edu', role: 'faculty', department: mgmt._id });
  const jatin = await mk({ name: 'Jatin', email: 'student@campus360.edu', role: 'student', department: cse._id, year: 1 });
  const aisha = await mk({ name: 'Aisha Khan', email: 'aisha@campus360.edu', role: 'student', department: cse._id, year: 2 });
  const rohan = await mk({ name: 'Rohan Mehta', email: 'rohan@campus360.edu', role: 'student', department: mgmt._id, year: 1 });

  // Department heads
  maintenance.head = ravi._id;
  it.head = neha._id;
  hostel.head = arjun._id;
  mess.head = meena._id;
  general.head = gopal._id;
  cse.head = shweta._id;
  mgmt.head = drVerma._id;
  await Promise.all([maintenance, it, hostel, mess, general, cse, mgmt].map((d) => d.save()));

  // ---- Facilities ----
  const facilities = await Facility.create([
    { name: 'Computer Lab 1', type: 'lab', capacity: 60, location: 'Block A, 2nd floor', description: '60 desktops, projector' },
    { name: 'Computer Lab 2', type: 'lab', capacity: 40, location: 'Block A, 3rd floor', description: '40 desktops, Linux' },
    { name: 'Seminar Hall', type: 'seminar_hall', capacity: 150, location: 'Block C, ground floor', description: 'Stage, mic, projector' },
    { name: 'Board Room', type: 'meeting_room', capacity: 20, location: 'Admin Block', openTime: '09:00', closeTime: '18:00' },
    { name: 'Badminton Court', type: 'court', capacity: 4, location: 'Sports Complex', openTime: '06:00', closeTime: '21:00' },
    { name: 'Basketball Court', type: 'court', capacity: 10, location: 'Sports Complex', openTime: '06:00', closeTime: '21:00' },
    { name: 'Main Auditorium', type: 'auditorium', capacity: 800, location: 'Central Block' },
  ]);

  // ---- Service requests in every state (inserted raw so dates can be backdated) ----
  const due = (p, created) => new Date(created.getTime() + SLA_HOURS[p] * HOUR);
  const rank = { low: 1, medium: 2, high: 3 };
  const reqs = [];
  const add = (r) => {
    const createdAt = r.createdAt;
    reqs.push({
      images: [],
      overdue: false,
      escalated: false,
      ...r,
      priorityRank: rank[r.priority],
      dueAt: due(r.priority, createdAt),
      updatedAt: r.closedAt || r.resolvedAt || r.assignedAt || createdAt,
    });
  };
  const H = (status, note, by, at) => ({ status, note, by: by._id, at });

  add({
    title: 'Fan not working in Room 214', description: 'Ceiling fan stopped working since last night. Regulator seems fine.',
    category: 'electrical', priority: 'medium', location: 'Boys Hostel B, Room 214', status: 'raised',
    raisedBy: jatin._id, department: maintenance._id, createdAt: ago(3),
    history: [H('raised', 'Request raised', jatin, ago(3))],
  });
  add({
    title: 'Wi-Fi drops every few minutes', description: 'Campus Wi-Fi in the library reading room keeps disconnecting.',
    category: 'it', priority: 'high', location: 'Library, Reading Room', status: 'assigned',
    raisedBy: aisha._id, department: it._id, assignedTo: neha._id, createdAt: ago(10), assignedAt: ago(9),
    history: [H('raised', 'Request raised', aisha, ago(10)), H('assigned', 'Assigned to Neha IT (IT Services)', admin, ago(9))],
  });
  add({
    title: 'Water leakage in washroom', description: 'Tap leaking continuously on 1st floor washroom.',
    category: 'plumbing', priority: 'high', location: 'Block B, 1st floor washroom', status: 'in_progress',
    raisedBy: rohan._id, department: maintenance._id, assignedTo: ravi._id, createdAt: ago(30), assignedAt: ago(29),
    overdue: true, escalated: true,
    history: [
      H('raised', 'Request raised', rohan, ago(30)),
      H('assigned', 'Assigned to Ravi Kumar (Maintenance)', admin, ago(29)),
      H('in_progress', 'Plumber on the way, part ordered', ravi, ago(20)),
    ],
  });
  add({
    title: 'Projector not turning on', description: 'Projector in CR-105 does not power on.',
    category: 'it', priority: 'medium', location: 'Block A, CR-105', status: 'resolved',
    raisedBy: shweta._id, department: it._id, assignedTo: neha._id, createdAt: ago(50), assignedAt: ago(48), resolvedAt: ago(26),
    resolutionNote: 'Replaced power cable.',
    history: [
      H('raised', 'Request raised', shweta, ago(50)),
      H('assigned', 'Assigned to Neha IT (IT Services)', admin, ago(48)),
      H('in_progress', 'Work started', neha, ago(40)),
      H('resolved', 'Replaced power cable.', neha, ago(26)),
    ],
  });
  add({
    title: 'Food quality in dinner', description: 'Dal served cold for the last three days.',
    category: 'mess', priority: 'low', location: 'Main Mess', status: 'closed',
    raisedBy: jatin._id, department: mess._id, assignedTo: meena._id, createdAt: ago(24 * 9), assignedAt: ago(24 * 9 - 2),
    resolvedAt: ago(24 * 7), closedAt: ago(24 * 6), resolutionNote: 'Food warmers repaired, served hot now.',
    rating: { stars: 4, comment: 'Better now, thanks!', at: ago(24 * 6), flagged: false, reviewed: false },
    history: [
      H('raised', 'Request raised', jatin, ago(24 * 9)),
      H('assigned', 'Assigned to Meena Mess (Mess Committee)', admin, ago(24 * 9 - 2)),
      H('in_progress', 'Work started', meena, ago(24 * 8)),
      H('resolved', 'Food warmers repaired, served hot now.', meena, ago(24 * 7)),
      H('closed', 'Confirmed fixed and closed', jatin, ago(24 * 6)),
    ],
  });
  add({
    title: 'Room door lock broken', description: 'Lock does not close properly.',
    category: 'hostel', priority: 'high', location: 'Girls Hostel A, Room 108', status: 'closed',
    raisedBy: aisha._id, department: hostel._id, assignedTo: arjun._id, createdAt: ago(24 * 14), assignedAt: ago(24 * 14 - 1),
    resolvedAt: ago(24 * 12), closedAt: ago(24 * 12 - 3), resolutionNote: 'Lock replaced.',
    rating: { stars: 2, comment: 'Took two days for a lock, felt unsafe.', at: ago(24 * 12 - 3), flagged: true, reviewed: false },
    history: [
      H('raised', 'Request raised', aisha, ago(24 * 14)),
      H('assigned', 'Assigned to Arjun Warden (Hostel Office)', admin, ago(24 * 14 - 1)),
      H('in_progress', 'Work started', arjun, ago(24 * 13)),
      H('resolved', 'Lock replaced.', arjun, ago(24 * 12)),
      H('closed', 'Confirmed fixed and closed', aisha, ago(24 * 12 - 3)),
    ],
  });
  // A few older closed ones to fill the weekly chart
  const older = [
    ['Tube light flickering', 'electrical', 'low', maintenance, sunil, rohan, 24 * 20, 5],
    ['Printer jam in lab', 'it', 'medium', it, neha, drVerma, 24 * 27, 4],
    ['AC not cooling', 'maintenance', 'medium', maintenance, ravi, shweta, 24 * 35, 3],
    ['Mess timing change', 'mess', 'low', mess, meena, rohan, 24 * 42, 5],
    ['Library ID card lost', 'other', 'low', general, gopal, jatin, 24 * 16, 4],
  ];
  older.forEach(([title, category, priority, dep, staff, by, h, stars]) => {
    add({
      title, description: `${title} - reported for demo data.`, category, priority, location: 'Campus', status: 'closed',
      raisedBy: by._id, department: dep._id, assignedTo: staff._id, createdAt: ago(h), assignedAt: ago(h - 1),
      resolvedAt: ago(h - 30), closedAt: ago(h - 34), resolutionNote: 'Fixed.',
      rating: { stars, comment: '', at: ago(h - 34), flagged: stars <= 2, reviewed: false },
      history: [
        H('raised', 'Request raised', by, ago(h)),
        H('assigned', `Assigned to ${staff.name} (${dep.name})`, admin, ago(h - 1)),
        H('in_progress', 'Work started', staff, ago(h - 10)),
        H('resolved', 'Fixed.', staff, ago(h - 30)),
        H('closed', 'Confirmed fixed and closed', by, ago(h - 34)),
      ],
    });
  });
  await ServiceRequest.collection.insertMany(reqs);

  // ---- Bookings ----
  const [lab1, , seminar, , badminton] = facilities;
  await Booking.create([
    { facility: lab1._id, bookedBy: shweta._id, date: dateStr(1), start: '10:00', end: '12:00', purpose: 'DBMS practical, MCA Sem 1' },
    { facility: seminar._id, bookedBy: drVerma._id, date: dateStr(2), start: '14:00', end: '16:00', purpose: 'Guest lecture on startups' },
    { facility: badminton._id, bookedBy: jatin._id, date: dateStr(1), start: '17:00', end: '18:00', purpose: 'Practice with friends' },
    { facility: lab1._id, bookedBy: aisha._id, date: dateStr(3), start: '15:00', end: '16:00', purpose: 'Project group work' },
  ]);

  // ---- Notices ----
  await Notice.create([
    { title: 'Mid-semester exams from next Monday', body: 'The mid-semester examination schedule is up on the notice board and the ERP. Carry your ID card.', audience: { roles: ['student'] }, pinned: true, postedBy: admin._id },
    { title: 'Hackathon 2026 - registrations open', body: '24-hour campus hackathon in the Main Auditorium. Teams of up to 4. Register with your department coordinator.', kind: 'event', eventDate: new Date(Date.now() + 10 * 24 * HOUR), postedBy: shweta._id, audience: { roles: [], departments: [], years: [] } },
    { title: 'CSE first-years: lab orientation', body: 'Orientation for Computer Lab 1 and 2 on Friday at 11:00.', audience: { roles: ['student'], departments: [cse._id], years: [1] }, postedBy: shweta._id },
    { title: 'Water supply interruption', body: 'Water supply in Hostel B will be off on Sunday 10:00-13:00 for tank cleaning.', postedBy: admin._id, expiresAt: new Date(Date.now() + 5 * 24 * HOUR), audience: { roles: [], departments: [], years: [] } },
  ]);

  // ---- Lost & Found ----
  await LostFound.create([
    { kind: 'found', title: 'Black water bottle (Milton)', description: 'Found near the badminton court benches.', itemType: 'bottle', location: 'Sports Complex', postedBy: rohan._id },
    { kind: 'lost', title: 'Student ID card - Aisha Khan', description: 'Lost somewhere between the library and the mess.', itemType: 'id_card', location: 'Library / Main Mess', postedBy: aisha._id },
    { kind: 'found', title: 'Scientific calculator', description: 'Casio fx-991EX left in CR-105.', itemType: 'electronics', location: 'Block A, CR-105', postedBy: shweta._id },
  ]);

  log(`[seed] done. Demo accounts (password: ${DEMO_PASSWORD}):`);
  log('  admin@campus360.edu | maintenance@campus360.edu | it@campus360.edu | faculty@campus360.edu | student@campus360.edu');
}

module.exports = { seed, DEMO_PASSWORD };

// Run directly: npm run seed
if (require.main === module) {
  (async () => {
    const { connectDB, disconnectDB } = require('./config/db');
    if (!process.env.MONGO_URI) {
      console.log('MONGO_URI is not set. The dev server seeds its in-memory database automatically - nothing to do.');
      process.exit(0);
    }
    await connectDB();
    await seed({ reset: process.argv.includes('--reset') });
    await disconnectDB();
  })().catch((e) => {
    console.error(e);
    mongoose.disconnect();
    process.exit(1);
  });
}
