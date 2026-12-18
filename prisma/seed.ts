import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Admin User (Configurable via Environment Variables)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@sonurajtravels.com").toLowerCase().trim();
  const rawAdminPassword = process.env.ADMIN_PASSWORD || "SonuRaj@Rajgir2026";
  const passwordHash = await bcrypt.hash(rawAdminPassword, 12);

  // Clean up any legacy default credentials
  await prisma.user.deleteMany({
    where: { email: "admin@royalchauffeur.com" },
  });

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      name: "Sonu Raj Operations Desk",
    },
    create: {
      email: adminEmail,
      name: "Sonu Raj Operations Desk",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log(`Configured active admin: ${admin.email}`);

  // 2. Vehicle Categories (EXACTLY THREE CATEGORIES: Sedan, SUV, Tempo Travellers & Buses)
  const categoriesData = [
    {
      slug: "sedan",
      name: "Executive Sedan",
      tagline: "Swift Dzire, Toyota Etios, Hyundai Aura or equivalent",
      description: "Spotless, climate-controlled sedans with professional uniformed chauffeurs. Ideal for airport transfers, corporate commutes, and comfortable city travel.",
      seatingCapacity: 4,
      luggageCapacity: 2,
      acAvailable: true,
      features: "Air Conditioning, Audio System, Ample Boot Space, Clean Interiors, Mobile Charger",
      imageUrl: "/images/fleet/sedan.jpg",
      sortOrder: 1,
    },
    {
      slug: "suv",
      name: "Premium SUV & MUV",
      tagline: "Toyota Innova Crysta, Maruti Suzuki Ertiga, Toyota Rumion, Hycross",
      description: "Generous legroom, comfortable seating, and exceptional highway comfort. The perfect choice for family vacations, hill stations, and outstation trips.",
      seatingCapacity: 7,
      luggageCapacity: 4,
      acAvailable: true,
      features: "Dual Zone AC, Push-back Captain Seats, Roof Airflow, Highway Stability, Large Luggage Room",
      imageUrl: "/images/fleet/suv.jpg",
      sortOrder: 2,
    },
    {
      slug: "tempo-traveller",
      name: "Tempo Travellers & Buses",
      tagline: "9-26 Seater Tempo Travellers & 32-45 Seater Tourist Buses",
      description: "Spacious and comfortable group transportation with professional chauffeurs. Perfect for family trips, weddings, religious tours, corporate outings, and large group journeys.",
      seatingCapacity: 26,
      luggageCapacity: 15,
      acAvailable: true,
      features: "Individual AC Vents, Pushback 2x1 Recliners, LED TV & Sound System, Large Separate Luggage Compartment, Air Suspension",
      imageUrl: "/images/fleet/tempo-traveller.jpg",
      sortOrder: 3,
    },
  ];

  const categories: Record<string, any> = {};
  for (const cat of categoriesData) {
    const created = await prisma.vehicleCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = created;
  }
  console.log(`Seeded ${Object.keys(categories).length} vehicle categories`);

  // Remove deprecated categories if present
  const oldCategories = await prisma.vehicleCategory.findMany({
    where: { slug: { in: ["luxury", "luxury-bus"] } },
  });
  for (const oldCat of oldCategories) {
    // Reassign any vehicles or requirements to tempo-traveller
    await prisma.vehicle.updateMany({
      where: { categoryId: oldCat.id },
      data: { categoryId: categories["tempo-traveller"].id },
    });
    await prisma.bookingVehicleRequirement.updateMany({
      where: { categoryId: oldCat.id },
      data: { categoryId: categories["tempo-traveller"].id },
    });
    await prisma.vehicleCategory.delete({
      where: { id: oldCat.id },
    });
  }

  // 3. Vehicles
  const vehiclesData = [
    // Executive Sedan
    { registrationNumber: "DL 01 AB 1010", name: "Maruti Suzuki Swift Dzire VXi (White)", categoryId: categories["sedan"].id, modelYear: 2024, seatingCapacity: 4, fuelType: "Petrol/CNG" },
    { registrationNumber: "DL 01 CD 2020", name: "Hyundai Aura S (White)", categoryId: categories["sedan"].id, modelYear: 2023, seatingCapacity: 4, fuelType: "Petrol/CNG" },
    { registrationNumber: "DL 01 CD 2025", name: "Toyota Etios GD (Silver)", categoryId: categories["sedan"].id, modelYear: 2023, seatingCapacity: 4, fuelType: "Diesel" },

    // Premium SUV & MUV
    { registrationNumber: "DL 01 EF 3030", name: "Toyota Innova Crysta 2.4 VX (Pearl White)", categoryId: categories["suv"].id, modelYear: 2024, seatingCapacity: 7, fuelType: "Diesel" },
    { registrationNumber: "DL 01 GH 4040", name: "Toyota Rumion S (Silver)", categoryId: categories["suv"].id, modelYear: 2023, seatingCapacity: 7, fuelType: "Petrol/CNG" },
    { registrationNumber: "DL 01 GH 4045", name: "Maruti Suzuki Ertiga ZXi (White)", categoryId: categories["suv"].id, modelYear: 2023, seatingCapacity: 7, fuelType: "Petrol/CNG" },
    { registrationNumber: "DL 01 GH 4050", name: "Mahindra Scorpio Classic (Black)", categoryId: categories["suv"].id, modelYear: 2024, seatingCapacity: 7, fuelType: "Diesel" },

    // Tempo Travellers & Buses
    { registrationNumber: "DL 01 JK 5040", name: "9-Seater Force Traveller Luxury (White)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 9, fuelType: "Diesel" },
    { registrationNumber: "DL 01 JK 5045", name: "12-Seater Force Traveller AC (White)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 12, fuelType: "Diesel" },
    { registrationNumber: "DL 01 JK 5050", name: "17-Seater Force Traveller Luxury (White)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 17, fuelType: "Diesel" },
    { registrationNumber: "DL 01 LM 6055", name: "20-Seater Force Traveller Maharaja (White)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 20, fuelType: "Diesel" },
    { registrationNumber: "DL 01 LM 6060", name: "26-Seater Mini Bus Coach (Golden White)", categoryId: categories["tempo-traveller"].id, modelYear: 2022, seatingCapacity: 26, fuelType: "Diesel" },
    { registrationNumber: "DL 01 NP 7065", name: "32-Seater Tourist Bus (White & Gold)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 32, fuelType: "Diesel" },
    { registrationNumber: "DL 01 NP 7070", name: "45-Seater Multi-Axle Luxury Bus (Silver Grey)", categoryId: categories["tempo-traveller"].id, modelYear: 2023, seatingCapacity: 45, fuelType: "Diesel" },
  ];

  const vehicles: any[] = [];
  for (const v of vehiclesData) {
    const vehicle = await prisma.vehicle.upsert({
      where: { registrationNumber: v.registrationNumber },
      update: v,
      create: v,
    });
    vehicles.push(vehicle);
  }
  console.log(`Seeded ${vehicles.length} fleet vehicles`);

  // 4. Drivers
  const driversData = [
    { name: "Rajesh Kumar", phone: "+91 98111 22233", licenseNumber: "DL-1420110012345", experienceYears: 12, notes: "Expert on Delhi-Jaipur and Delhi-Agra highway routes." },
    { name: "Suresh Sharma", phone: "+91 98222 33344", licenseNumber: "DL-1420150054321", experienceYears: 8, notes: "Specialist in airport transfers and local NCR corporate duties." },
    { name: "Baljit Singh", phone: "+91 98333 44455", licenseNumber: "DL-1420100067890", experienceYears: 15, notes: "Commercial heavy passenger license holder (Tempo Traveller & Coaches)." },
    { name: "Vikram Malhotra", phone: "+91 98444 55566", licenseNumber: "DL-1420180098765", experienceYears: 7, notes: "Fluent in Hindi and English. Preferred driver for VIP guest delegations." },
  ];

  const drivers: any[] = [];
  for (const d of driversData) {
    const driver = await prisma.driver.upsert({
      where: { licenseNumber: d.licenseNumber },
      update: d,
      create: d,
    });
    drivers.push(driver);
  }
  console.log(`Seeded ${drivers.length} experienced drivers`);

  // 5. Demo Customers & Bookings
  const demoCustomer = await prisma.customer.upsert({
    where: { phone: "9876543210" },
    update: {},
    create: {
      name: "Vikram Singhania",
      phone: "9876543210",
      email: "vikram.singhania@example.com",
    },
  });

  const demoCustomer2 = await prisma.customer.upsert({
    where: { phone: "9812345678" },
    update: {},
    create: {
      name: "Pooja Verma",
      phone: "9812345678",
      email: "pooja.verma@example.com",
    },
  });

  // Booking 1: Pending Review (Airport transfer)
  const booking1 = await prisma.booking.upsert({
    where: { reference: "TT-2026-1001" },
    update: {},
    create: {
      reference: "TT-2026-1001",
      customerId: demoCustomer.id,
      serviceType: "airport",
      tripType: "one_way",
      pickupLocation: "Terminal 3, IGI Airport, New Delhi",
      dropLocation: "DLF Phase 5, Golf Course Road, Gurugram",
      pickupDateTime: new Date(Date.now() + 86400000 * 2), // 2 days later
      durationDays: 1,
      passengerCount: 3,
      totalVehicles: 1,
      specialRequests: "Flight arrives at 14:30. Driver with name board requested.",
      status: "PENDING_REVIEW",
      vehicleRequirements: {
        create: [
          { categoryId: categories["sedan"].id, quantity: 1, notes: "Sedan with good luggage space" },
        ],
      },
      auditLogs: {
        create: [
          { entityType: "BOOKING", entityId: "TT-2026-1001", action: "CREATED", performedBy: "CUSTOMER", details: "Online enquiry submitted via booking form." },
        ],
      },
    },
  });

  // Booking 2: Quotation Sent (Outstation Trip)
  const booking2 = await prisma.booking.upsert({
    where: { reference: "TT-2026-1002" },
    update: {},
    create: {
      reference: "TT-2026-1002",
      customerId: demoCustomer2.id,
      serviceType: "outstation",
      tripType: "round_trip",
      pickupLocation: "South Extension Part 2, New Delhi",
      dropLocation: "Civil Lines, Jaipur, Rajasthan",
      pickupDateTime: new Date(Date.now() + 86400000 * 4), // 4 days later
      returnDateTime: new Date(Date.now() + 86400000 * 6), // 6 days later
      durationDays: 3,
      passengerCount: 5,
      totalVehicles: 1,
      specialRequests: "Family vacation with senior citizens. Clean car with smooth suspension.",
      status: "QUOTATION_SENT",
      vehicleRequirements: {
        create: [
          { categoryId: categories["suv"].id, quantity: 1, notes: "Innova Crysta 7-seater" },
        ],
      },
      quotation: {
        create: {
          baseFare: 14500,
          driverAllowance: 1500,
          tollAndTaxes: 1200,
          nightCharges: 0,
          discount: 500,
          totalAmount: 16700,
          tokenAmountRequired: 3000,
          validityHours: 48,
          paymentDeadline: new Date(Date.now() + 86400000 * 2),
          termsAndConditions: "Quotation includes vehicle, driver allowance, and estimated expressway tolls. Extra km beyond 750 km charged at ₹18/km.",
          status: "SENT",
        },
      },
      auditLogs: {
        create: [
          { entityType: "BOOKING", entityId: "TT-2026-1002", action: "CREATED", performedBy: "CUSTOMER", details: "Online enquiry submitted." },
          { entityType: "QUOTATION", entityId: "TT-2026-1002", action: "QUOTATION_SENT", performedBy: admin.email, details: "Prepared quotation of ₹16,700 with ₹3,000 token." },
        ],
      },
    },
  });

  // Booking 3: Confirmed Bulk Wedding Booking with Vehicle & Driver Allocation
  const booking3 = await prisma.booking.upsert({
    where: { reference: "TT-2026-1003" },
    update: {},
    create: {
      reference: "TT-2026-1003",
      customerId: demoCustomer.id,
      serviceType: "wedding_event",
      tripType: "multi_day",
      pickupLocation: "Radisson Blu, Dwarka, New Delhi",
      dropLocation: "ITC Grand Bharat, Tauru Road, Gurugram",
      pickupDateTime: new Date(Date.now() + 86400000 * 7),
      returnDateTime: new Date(Date.now() + 86400000 * 9),
      durationDays: 3,
      passengerCount: 40,
      totalVehicles: 3,
      specialRequests: "Wedding guests transportation. Multiple shuttles required between hotels.",
      status: "CONFIRMED",
      vehicleRequirements: {
        create: [
          { categoryId: categories["suv"].id, quantity: 2, notes: "2 Innova Crystas for bridal entourage" },
          { categoryId: categories["tempo-traveller"].id, quantity: 1, notes: "1 Tempo Traveller 26-seater for relatives" },
        ],
      },
      quotation: {
        create: {
          baseFare: 42000,
          driverAllowance: 4500,
          tollAndTaxes: 2500,
          nightCharges: 1000,
          discount: 2000,
          totalAmount: 48000,
          tokenAmountRequired: 10000,
          validityHours: 48,
          status: "ACCEPTED",
        },
      },
      payments: {
        create: [
          {
            amount: 10000,
            currency: "INR",
            gateway: "OFFLINE_UPI",
            status: "SUCCESS",
            offlineReference: "UPI-AXIS-98234891238",
            notes: "Token advance received via UPI bank transfer.",
            verifiedAt: new Date(),
          },
        ],
      },
      vehicleAssignments: {
        create: [
          { vehicleId: vehicles[2].id, driverId: drivers[0].id, notes: "Bridal family car" },
          { vehicleId: vehicles[4].id, driverId: drivers[2].id, notes: "Guest shuttle coach" },
        ],
      },
      auditLogs: {
        create: [
          { entityType: "BOOKING", entityId: "TT-2026-1003", action: "CREATED", performedBy: "CUSTOMER", details: "Bulk wedding enquiry created." },
          { entityType: "PAYMENT", entityId: "TT-2026-1003", action: "PAYMENT_VERIFIED", performedBy: admin.email, details: "₹10,000 token verified via UPI." },
          { entityType: "BOOKING", entityId: "TT-2026-1003", action: "STATUS_CHANGED", performedBy: admin.email, details: "Status updated to CONFIRMED. Vehicles and drivers allocated." },
        ],
      },
    },
  });

  console.log(`Seeded demo bookings: ${booking1.reference}, ${booking2.reference}, ${booking3.reference}`);
  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
