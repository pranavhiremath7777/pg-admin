package com.pgplatform.config;

import com.pgplatform.modules.billing.Payment;
import com.pgplatform.modules.billing.PaymentRepository;
import com.pgplatform.modules.billing.RentInvoice;
import com.pgplatform.modules.billing.RentInvoiceRepository;
import com.pgplatform.modules.complaint.Complaint;
import com.pgplatform.modules.complaint.ComplaintRepository;
import com.pgplatform.modules.expense.ExpenseRepository;
import com.pgplatform.modules.expense.PropertyExpense;
import com.pgplatform.modules.inventory.Bed;
import com.pgplatform.modules.inventory.BedRepository;
import com.pgplatform.modules.inventory.Room;
import com.pgplatform.modules.inventory.RoomRepository;
import com.pgplatform.modules.mess.*;
import com.pgplatform.modules.property.Organization;
import com.pgplatform.modules.property.OrganizationRepository;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.BedAllocation;
import com.pgplatform.modules.tenant.BedAllocationRepository;
import com.pgplatform.modules.tenant.Tenant;
import com.pgplatform.modules.tenant.TenantRepository;
import com.pgplatform.modules.user.AppUser;
import com.pgplatform.modules.user.Role;
import com.pgplatform.modules.user.UserRepository;
import com.pgplatform.modules.notice.Notice;
import com.pgplatform.modules.notice.NoticeRepository;
import com.pgplatform.modules.visitor.Visitor;
import com.pgplatform.modules.visitor.VisitorRepository;
import com.pgplatform.modules.staff.Staff;
import com.pgplatform.modules.staff.StaffRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PropertyRepository propertyRepository;
    private final RoomRepository roomRepository;
    private final BedRepository bedRepository;
    private final TenantRepository tenantRepository;
    private final BedAllocationRepository allocationRepository;
    private final RentInvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final FoodMenuRepository foodMenuRepository;
    private final MealOptOutRepository mealOptOutRepository;
    private final ExpenseRepository expenseRepository;
    private final VisitorRepository visitorRepository;
    private final NoticeRepository noticeRepository;
    private final StaffRepository staffRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      OrganizationRepository organizationRepository,
                      PropertyRepository propertyRepository,
                      RoomRepository roomRepository,
                      BedRepository bedRepository,
                      TenantRepository tenantRepository,
                      BedAllocationRepository allocationRepository,
                      RentInvoiceRepository invoiceRepository,
                      PaymentRepository paymentRepository,
                      ComplaintRepository complaintRepository,
                      FoodMenuRepository foodMenuRepository,
                      MealOptOutRepository mealOptOutRepository,
                      ExpenseRepository expenseRepository,
                      VisitorRepository visitorRepository,
                      NoticeRepository noticeRepository,
                      StaffRepository staffRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.propertyRepository = propertyRepository;
        this.roomRepository = roomRepository;
        this.bedRepository = bedRepository;
        this.tenantRepository = tenantRepository;
        this.allocationRepository = allocationRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.complaintRepository = complaintRepository;
        this.foodMenuRepository = foodMenuRepository;
        this.mealOptOutRepository = mealOptOutRepository;
        this.expenseRepository = expenseRepository;
        this.visitorRepository = visitorRepository;
        this.noticeRepository = noticeRepository;
        this.staffRepository = staffRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed Organization & Admin if not present
        Organization org;
        if (organizationRepository.count() == 0) {
            org = new Organization("StayHub Living Group", "admin@stayhub.com", "9876543210");
            org.setBusinessRegNo("STAYHUB-IN-2026-BLR");
            org = organizationRepository.save(org);

            AppUser owner = new AppUser(
                    "Admin Owner",
                    "admin@stayhub.com",
                    "9876543210",
                    passwordEncoder.encode("admin123"),
                    Role.ORG_OWNER,
                    org
            );
            userRepository.save(owner);

            System.out.println(">>> SEEDING COMPLETE: Organization and Default Admin initialized <<<");
        } else {
            org = organizationRepository.findAll().get(0);
        }

        final Organization finalOrg = org;

        // 2. Seed Default Properties (Branches) if not present
        Property propKoramangala = propertyRepository.findByPropertyCode("SH-KOR-01").orElseGet(() -> {
            Property p = new Property();
            p.setOrganization(finalOrg);
            p.setName("Koramangala Main Branch");
            p.setPropertyCode("SH-KOR-01");
            p.setCity("Bengaluru");
            p.setState("Karnataka");
            p.setPincode("560034");
            p.setAddressLine("124, 5th Block, Near Jyoti Nivas College, Koramangala");
            p.setManagerName("Rajesh Kumar");
            p.setManagerPhone("9876500001");
            p.setBillingCycleDay(1);
            p.setLateFeePerDay(new BigDecimal("100.00"));
            p.setNoticePeriodDays(30);
            p.setTotalFloors(3);
            return propertyRepository.save(p);
        });

        Property propHsr = propertyRepository.findByPropertyCode("SH-HSR-02").orElseGet(() -> {
            Property p = new Property();
            p.setOrganization(finalOrg);
            p.setName("HSR Layout Luxury Branch");
            p.setPropertyCode("SH-HSR-02");
            p.setCity("Bengaluru");
            p.setState("Karnataka");
            p.setPincode("560102");
            p.setAddressLine("45, 14th Main, Sector 4, HSR Layout");
            p.setManagerName("Suresh Rao");
            p.setManagerPhone("9876500002");
            p.setBillingCycleDay(1);
            p.setLateFeePerDay(new BigDecimal("150.00"));
            p.setNoticePeriodDays(30);
            p.setTotalFloors(4);
            return propertyRepository.save(p);
        });

        // 3. Seed Rooms, Beds, and Active Tenants
        if (roomRepository.count() == 0) {
            System.out.println(">>> SEEDING ROOMS, BEDS, AND ACTIVE RESIDENTS <<<");

            // --- Koramangala Branch Inventory ---
            Room r101K = createRoom(propKoramangala, "101", 1, "DOUBLE_SHARING", new BigDecimal("8500.00"), true, true, false);
            Bed b101A = createBed(r101K, propKoramangala, "A", new BigDecimal("8500.00"));
            createBed(r101K, propKoramangala, "B", new BigDecimal("8500.00"));

            Room r102K = createRoom(propKoramangala, "102", 1, "DOUBLE_SHARING", new BigDecimal("8500.00"), true, false, false);
            Bed b102A = createBed(r102K, propKoramangala, "A", new BigDecimal("8500.00"));
            Bed b102B = createBed(r102K, propKoramangala, "B", new BigDecimal("8500.00"));

            Room r201K = createRoom(propKoramangala, "201", 2, "SINGLE_PRIVATE", new BigDecimal("14000.00"), true, true, true);
            Bed b201A = createBed(r201K, propKoramangala, "A", new BigDecimal("14000.00"));

            Room r202K = createRoom(propKoramangala, "202", 2, "TRIPLE_SHARING", new BigDecimal("6500.00"), false, false, false);
            createBed(r202K, propKoramangala, "A", new BigDecimal("6500.00"));
            createBed(r202K, propKoramangala, "B", new BigDecimal("6500.00"));
            createBed(r202K, propKoramangala, "C", new BigDecimal("6500.00"));

            // --- HSR Layout Inventory ---
            Room r101H = createRoom(propHsr, "101", 1, "SINGLE_PRIVATE", new BigDecimal("18000.00"), true, true, true);
            createBed(r101H, propHsr, "A", new BigDecimal("18000.00"));

            Room r102H = createRoom(propHsr, "102", 1, "DOUBLE_SHARING", new BigDecimal("10500.00"), true, true, false);
            createBed(r102H, propHsr, "A", new BigDecimal("10500.00"));
            createBed(r102H, propHsr, "B", new BigDecimal("10500.00"));

            // Seed Active Residents with Bed Allocations
            BedAllocation alloc1 = createTenantWithAllocation(
                    propKoramangala, b101A, "Aarav Sharma", "9876511111", "aarav.sharma@gmail.com",
                    "MALE", "ACTIVE", "Ramesh Sharma", "9876599991", "AADHAAR", "123456789012",
                    LocalDate.of(2026, 1, 15), new BigDecimal("8500.00"), new BigDecimal("17000.00")
            );

            BedAllocation alloc2 = createTenantWithAllocation(
                    propKoramangala, b102A, "Priya Patel", "9876522222", "priya.patel@gmail.com",
                    "FEMALE", "ACTIVE", "Kishore Patel", "9876599992", "AADHAAR", "234567890123",
                    LocalDate.of(2026, 2, 1), new BigDecimal("8500.00"), new BigDecimal("17000.00")
            );

            BedAllocation alloc3 = createTenantWithAllocation(
                    propKoramangala, b102B, "Ananya Gupta", "9876533333", "ananya.gupta@gmail.com",
                    "FEMALE", "ACTIVE", "Rajesh Gupta", "9876599993", "PAN", "ABCDE1234F",
                    LocalDate.of(2026, 3, 10), new BigDecimal("8500.00"), new BigDecimal("17000.00")
            );

            BedAllocation alloc4 = createTenantWithAllocation(
                    propKoramangala, b201A, "Vikram Malhotra", "9876544444", "vikram.m@gmail.com",
                    "MALE", "ACTIVE", "Sanjay Malhotra", "9876599994", "PASSPORT", "P1234567",
                    LocalDate.of(2026, 4, 1), new BigDecimal("14000.00"), new BigDecimal("28000.00")
            );

            // Seed Sample Rent Invoices
            createInvoiceWithPayment(propKoramangala, alloc1, "INV-202610-101A", "2026-10", new BigDecimal("8500.00"), new BigDecimal("8500.00"), "PAID", "UPI", "UPI-REF-998822");
            createInvoiceWithPayment(propKoramangala, alloc2, "INV-202610-102A", "2026-10", new BigDecimal("8700.00"), new BigDecimal("6700.00"), "PARTIALLY_PAID", "BANK_TRANSFER", "NEFT-HDFC-1122");
            createInvoiceWithPayment(propKoramangala, alloc3, "INV-202610-102B", "2026-10", new BigDecimal("8700.00"), BigDecimal.ZERO, "OVERDUE", null, null);
            createInvoiceWithPayment(propKoramangala, alloc4, "INV-202610-201A", "2026-10", new BigDecimal("14600.00"), BigDecimal.ZERO, "OVERDUE", null, null);

            System.out.println(">>> SEEDING COMPLETE: Baseline Inventory, Tenants & Invoices initialized <<<");
        }

        // 4. Seed Sample Complaints
        if (complaintRepository.count() == 0) {
            List<Tenant> kTenants = tenantRepository.findByPropertyIdOrderByCreatedAtDesc(propKoramangala.getId());
            if (!kTenants.isEmpty()) {
                Tenant t1 = kTenants.get(0);
                Complaint c1 = new Complaint();
                c1.setProperty(propKoramangala);
                c1.setTenant(t1);
                c1.setTicketNumber("TKT-202610-E101");
                c1.setCategory("ELECTRICAL");
                c1.setTitle("Air conditioner remote sensor unresponsive");
                c1.setDescription("AC turns on manually but remote cannot change temperature. Room gets too cold at night.");
                c1.setPriority("HIGH");
                c1.setStatus("IN_PROGRESS");
                c1.setAssignedTo("Ramesh Electrician");
                c1.setSlaDeadline(Instant.now().plus(Duration.ofHours(18)));
                complaintRepository.save(c1);

                if (kTenants.size() > 1) {
                    Tenant t2 = kTenants.get(1);
                    Complaint c2 = new Complaint();
                    c2.setProperty(propKoramangala);
                    c2.setTenant(t2);
                    c2.setTicketNumber("TKT-202610-P102");
                    c2.setCategory("PLUMBING");
                    c2.setTitle("Bathroom tap dripping slowly");
                    c2.setDescription("The main washbasin faucet in room 102 has a slow continuous drip.");
                    c2.setPriority("MEDIUM");
                    c2.setStatus("OPEN");
                    c2.setSlaDeadline(Instant.now().plus(Duration.ofHours(36)));
                    complaintRepository.save(c2);
                }

                if (kTenants.size() > 2) {
                    Tenant t3 = kTenants.get(2);
                    Complaint c3 = new Complaint();
                    c3.setProperty(propKoramangala);
                    c3.setTenant(t3);
                    c3.setTicketNumber("TKT-202610-W103");
                    c3.setCategory("WIFI");
                    c3.setTitle("Wi-Fi connection drop on 1st floor");
                    c3.setDescription("Internet speed drops below 5 Mbps during peak evening hours.");
                    c3.setPriority("URGENT");
                    c3.setStatus("RESOLVED");
                    c3.setAssignedTo("Network Ops Team");
                    c3.setSlaDeadline(Instant.now().minus(Duration.ofHours(2)));
                    c3.setResolutionNotes("Fiber ONT router replaced with dual-band 5GHz router. Speed tested at 150 Mbps.");
                    c3.setResolvedAt(Instant.now().minus(Duration.ofHours(4)));
                    complaintRepository.save(c3);
                }
            }
            System.out.println(">>> SEEDING COMPLETE: Maintenance Tickets initialized <<<");
        }

        // 5. Seed Mess Weekly Menus & Sample Opt-Outs
        if (foodMenuRepository.count() == 0) {
            seedWeeklyMenu(propKoramangala);
            System.out.println(">>> SEEDING COMPLETE: Food Menus initialized <<<");
        }

        if (mealOptOutRepository.count() == 0) {
            List<Tenant> activeTenants = tenantRepository.findByPropertyIdOrderByCreatedAtDesc(propKoramangala.getId());
            if (activeTenants.size() >= 2) {
                MealOptOut opt1 = new MealOptOut(
                        propKoramangala,
                        activeTenants.get(1),
                        LocalDate.now(),
                        MealType.DINNER,
                        "Dining out with office colleagues"
                );
                mealOptOutRepository.save(opt1);

                if (activeTenants.size() >= 3) {
                    MealOptOut opt2 = new MealOptOut(
                            propKoramangala,
                            activeTenants.get(2),
                            LocalDate.now(),
                            MealType.DINNER,
                            "Visiting relatives in Whitefield"
                    );
                    mealOptOutRepository.save(opt2);
                }
            }
            System.out.println(">>> SEEDING COMPLETE: Sample Meal Opt-Outs initialized <<<");
        }

        // 6. Seed Operational Expenses
        if (expenseRepository.count() == 0) {
            seedExpenses(propKoramangala);
            System.out.println(">>> SEEDING COMPLETE: Operational Expenses initialized <<<");
        }

        // 7. Seed Visitors
        if (visitorRepository.count() == 0) {
            seedVisitors(propKoramangala);
            System.out.println(">>> SEEDING COMPLETE: Gate Visitors initialized <<<");
        }

        // 8. Seed Notices & Announcements
        if (noticeRepository.count() == 0) {
            seedNotices(propKoramangala);
            System.out.println(">>> SEEDING COMPLETE: Campus Notices & Announcements initialized <<<");
        }

        // 9. Seed Staff Members
        if (staffRepository.count() == 0) {
            seedStaff(propKoramangala, propHsr);
            System.out.println(">>> SEEDING COMPLETE: Staff Directory initialized <<<");
        }
    }

    private void seedStaff(Property propKoramangala, Property propHsr) {
        // Koramangala Staff (matching Screen 8)
        staffRepository.save(new Staff(propKoramangala, "Ramesh", "Maintenance", "9876543210", "Available", "#3B82F6"));
        staffRepository.save(new Staff(propKoramangala, "Sita", "Housekeeping", "9876543211", "Working", "#10B981"));
        staffRepository.save(new Staff(propKoramangala, "Mahesh", "Security", "9876543212", "On Duty", "#F59E0B"));
        staffRepository.save(new Staff(propKoramangala, "Priya", "Housekeeping", "9876543213", "Available", "#8B5CF6"));
        staffRepository.save(new Staff(propKoramangala, "Karan", "Maintenance", "9876543214", "Leave", "#EF4444"));
        staffRepository.save(new Staff(propKoramangala, "Sunil", "Cook / Mess", "9876543215", "Working", "#EC4899"));

        // HSR Branch Staff
        if (propHsr != null) {
            staffRepository.save(new Staff(propHsr, "Rajesh", "Security", "9876543220", "On Duty", "#F59E0B"));
            staffRepository.save(new Staff(propHsr, "Anita", "Housekeeping", "9876543221", "Available", "#10B981"));
            staffRepository.save(new Staff(propHsr, "Vikram", "Maintenance", "9876543222", "Working", "#3B82F6"));
        }
    }

    private void seedNotices(Property prop) {
        Notice n1 = new Notice(
                prop,
                "BESCOM Scheduled Power Maintenance & Backup Generator Schedule",
                "BESCOM has scheduled 11KV feeder line preventive maintenance for the layout on Thursday between 02:00 PM and 05:00 PM. High-capacity diesel generator backup will supply power to all common areas, elevators, Wi-Fi routers, and lighting. Please keep high-wattage heating appliances (geysers, irons) off during generator operation.",
                "MAINTENANCE",
                "URGENT",
                true,
                "Facility Operations Desk",
                Instant.now().plus(Duration.ofDays(3))
        );
        noticeRepository.save(n1);

        Notice n2 = new Notice(
                prop,
                "Diwali Rooftop Celebration & Grand Community Dinner Gala",
                "We invite all residents to the rooftop terrace this Friday at 7:30 PM for our annual StayHub Diwali community evening! Experience festive fairy lights, traditional sweets, acoustic music, fun games, and an exclusive gala dinner buffet. Feel free to bring friends and wear festive traditional attire.",
                "EVENT",
                "HIGH",
                true,
                "Community Experience Team",
                Instant.now().plus(Duration.ofDays(7))
        );
        noticeRepository.save(n2);

        Notice n3 = new Notice(
                prop,
                "Bi-Weekly Overhead Water Tank Cleaning & RO Purifier Servicing",
                "Professional deep sanitization of all overhead and underground water reservoirs, along with multi-stage filter replacements for all water dispensers, will take place on Saturday from 09:00 AM to 01:00 PM. Water supply will be temporarily paused during cleaning hours. Please store sufficient drinking water beforehand.",
                "MAINTENANCE",
                "NORMAL",
                false,
                "Property Management",
                Instant.now().plus(Duration.ofDays(5))
        );
        noticeRepository.save(n3);

        Notice n4 = new Notice(
                prop,
                "Updated Campus Security Guidelines: Visitor Passes & Night Curfew",
                "To ensure maximum safety for all residents, all external visitors must be issued a digital gate pass at the security desk upon arrival and must exit premises before 10:00 PM. Any overnight stay requires prior warden permission submitted via the portal 24 hours in advance.",
                "RULE_UPDATE",
                "HIGH",
                false,
                "Campus Chief Warden",
                Instant.now().plus(Duration.ofDays(30))
        );
        noticeRepository.save(n4);
    }

    private void seedVisitors(Property prop) {
        List<Tenant> activeTenants = tenantRepository.findByPropertyIdOrderByCreatedAtDesc(prop.getId());
        if (!activeTenants.isEmpty()) {
            Visitor v1 = new Visitor(
                    prop,
                    activeTenants.get(0),
                    "Rohan Kapoor",
                    "+919876501234",
                    "VIS-202610-1011",
                    "Study & College Project Discussion",
                    Instant.now().minus(Duration.ofMinutes(45))
            );
            v1.setStatus("CHECKED_IN");
            visitorRepository.save(v1);

            if (activeTenants.size() > 1) {
                Visitor v2 = new Visitor(
                        prop,
                        activeTenants.get(1),
                        "Meenakshi Patel",
                        "+919876505678",
                        "VIS-202610-1022",
                        "Parents Visit & Lunch",
                        Instant.now().minus(Duration.ofHours(2))
                );
                v2.setStatus("CHECKED_IN");
                visitorRepository.save(v2);
            }

            if (activeTenants.size() > 2) {
                Visitor v3 = new Visitor(
                        prop,
                        activeTenants.get(2),
                        "Kiran Das (Delivery)",
                        "+919876509988",
                        "VIS-202610-1033",
                        "Parcel Handover & Verification",
                        Instant.now().minus(Duration.ofHours(4))
                );
                v3.setCheckOutTime(Instant.now().minus(Duration.ofHours(3).plusMinutes(45)));
                v3.setStatus("CHECKED_OUT");
                visitorRepository.save(v3);
            }
        }
    }

    private void seedExpenses(Property prop) {
        expenseRepository.save(new PropertyExpense(prop, "GROCERY", new BigDecimal("18500.00"), LocalDate.of(2026, 10, 2), "UPI", "Metro Cash & Carry", "Monthly rice, wheat flour, oil, spices & dairy provisions", null));
        expenseRepository.save(new PropertyExpense(prop, "STAFF_SALARY", new BigDecimal("24000.00"), LocalDate.of(2026, 10, 1), "BANK_TRANSFER", "Staff Payroll", "Monthly salaries for head cook & two housekeeping staff", null));
        expenseRepository.save(new PropertyExpense(prop, "ELECTRICITY_BILL", new BigDecimal("7850.00"), LocalDate.of(2026, 10, 3), "UPI", "BESCOM Karnataka", "Commercial meter electricity consumption for Sept-Oct", null));
        expenseRepository.save(new PropertyExpense(prop, "INTERNET", new BigDecimal("2499.00"), LocalDate.of(2026, 10, 1), "UPI", "ACT Fibernet Commercial", "300 Mbps unlimited lease-line internet for 3 floors", null));
        expenseRepository.save(new PropertyExpense(prop, "WATER_BILL", new BigDecimal("3200.00"), LocalDate.of(2026, 10, 4), "CASH", "Koramangala Water Tanker Services", "4 x 6000L clean freshwater supply tankers", null));
        expenseRepository.save(new PropertyExpense(prop, "REPAIRS", new BigDecimal("1500.00"), LocalDate.of(2026, 10, 5), "CASH", "Sri Balaji Hardware", "Replacement bathroom mixer taps & LED tube lights", null));
    }

    private void seedWeeklyMenu(Property prop) {
        // MONDAY
        saveMenuItem(prop, DayOfWeek.MONDAY, MealType.BREAKFAST, "Masala Dosa, Sambar & Coconut Chutney", "Crispy golden dosas with spiced aloo masala, piping sambar, fresh coconut chutney, boiled eggs & filter coffee", "07:30 AM - 10:00 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.MONDAY, MealType.LUNCH, "North Indian Thali & Paneer Butter Masala", "Paneer butter masala, yellow dal tadka, jeera rice, tawa phulkas, fresh cucumber salad & gulab jamun", "12:30 PM - 02:30 PM", "08:30 AM", false);
        saveMenuItem(prop, DayOfWeek.MONDAY, MealType.SNACKS, "Hot Samosa & Masala Ginger Tea", "Crisp flaky potato samosas with tangy tamarind & fresh mint dips accompanied by hot ginger chai", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.MONDAY, MealType.DINNER, "Aloo Gobhi, Dal Makhani & Phulkas", "Home-style aloo gobhi dry curry, slow-simmered dal makhani, steamed basmati rice, curd & rotis", "08:00 PM - 10:15 PM", "05:00 PM", false);

        // TUESDAY
        saveMenuItem(prop, DayOfWeek.TUESDAY, MealType.BREAKFAST, "Indori Poha, Boiled Eggs & Filter Coffee", "Steamed beaten rice with mustard, roasted peanuts, sev garnish, lemon wedges, boiled eggs & coffee", "07:30 AM - 10:00 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.TUESDAY, MealType.LUNCH, "Rajma Chawal, Kadhi Pakora & Phulka", "Punjabi slow-cooked rajma masala, steamed fragrant rice, Punjabi kadhi with onion pakoras & papad", "12:30 PM - 02:30 PM", "08:30 AM", false);
        saveMenuItem(prop, DayOfWeek.TUESDAY, MealType.SNACKS, "Crispy Veg Cutlets & Lemon Mint Tea", "Beetroot-potato vegetable cutlets with coriander-mint chutney and refreshing lemon tea", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.TUESDAY, MealType.DINNER, "Paneer Bhurji, Mixed Dal & Rotis", "Scrambled spiced cottage cheese, homestyle panchmel dal fry, steamed rice & hot tawa chapatis", "08:00 PM - 10:15 PM", "05:00 PM", false);

        // WEDNESDAY
        saveMenuItem(prop, DayOfWeek.WEDNESDAY, MealType.BREAKFAST, "Idli, Medu Vada & Hot Sambar", "Soft steamed idlis, crunchy pepper medu vadas, south Indian sambar, coconut & tomato chutneys", "07:30 AM - 10:00 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.WEDNESDAY, MealType.LUNCH, "Egg Curry / Malai Kofta Special & Rice", "Rich cream malai kofta / homestyle egg curry, jeera rice, yellow moong dal & butter phulkas", "12:30 PM - 02:30 PM", "08:30 AM", true);
        saveMenuItem(prop, DayOfWeek.WEDNESDAY, MealType.SNACKS, "Mumbai Pav Bhaji & Cutting Chai", "Buttery spiced mashed bhaji with warm toasted butter pav buns, chopped onions & lemon wedges", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.WEDNESDAY, MealType.DINNER, "Seasonal Mixed Veg, Chana Dal & Chapatis", "Tawa mix veg gravy, homestyle chana dal fry, basmati rice, curd & soft rotis", "08:00 PM - 10:15 PM", "05:00 PM", false);

        // THURSDAY
        saveMenuItem(prop, DayOfWeek.THURSDAY, MealType.BREAKFAST, "Aloo Parathas with Butter & Fresh Curd", "Crispy spiced potato parathas, amul butter dollop, home-set curd, mixed mango pickle & masala chai", "07:30 AM - 10:00 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.THURSDAY, MealType.LUNCH, "Chole Bhature & Boondi Raita", "Amritsari spiced kabuli chana chole, fluffy hot bhature / rotis, steamed rice & chilled boondi raita", "12:30 PM - 02:30 PM", "08:30 AM", false);
        saveMenuItem(prop, DayOfWeek.THURSDAY, MealType.SNACKS, "Warm Walnut Banana Bread & Tea", "Freshly baked moist walnut banana bread slices served with cardamon masala tea", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.THURSDAY, MealType.DINNER, "Palak Paneer, Moong Dal & Phulkas", "Nutritious creamy spinach palak paneer, simple yellow dal, steamed rice & hot rotis", "08:00 PM - 10:15 PM", "05:00 PM", false);

        // FRIDAY
        saveMenuItem(prop, DayOfWeek.FRIDAY, MealType.BREAKFAST, "Uttapam, Veg Upma & Coconut Chutney", "Fluffy onion-tomato uttapams, roasted semolina vegetable upma, coconut chutney & filter coffee", "07:30 AM - 10:00 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.FRIDAY, MealType.LUNCH, "Hyderabadi Dum Biryani Feast", "Fragrant layered basmati dum biryani (Veg / Chicken), mirchi ka salan, onion-cucumber raita & dessert", "12:30 PM - 02:30 PM", "08:30 AM", true);
        saveMenuItem(prop, DayOfWeek.FRIDAY, MealType.SNACKS, "Crispy Mirchi Pakoda & Adrak Chai", "Batter fried stuffed chili fritters with crunchy exterior and strong ginger chai", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.FRIDAY, MealType.DINNER, "Kadhai Veg, Dal Tadka & Jeera Pulao", "Wok-tossed vegetables in whole spices, toor dal tadka, cumin pulao & soft tawa rotis", "08:00 PM - 10:15 PM", "05:00 PM", false);

        // SATURDAY
        saveMenuItem(prop, DayOfWeek.SATURDAY, MealType.BREAKFAST, "Poori Saagu & Filter Coffee", "Fluffy golden pooris with flavorful spiced potato saagu & South Indian filter coffee", "08:00 AM - 10:30 AM", "10:00 PM (Prev Night)", false);
        saveMenuItem(prop, DayOfWeek.SATURDAY, MealType.LUNCH, "Ghee Dal Khichdi & Aloo Jeera", "Comforting yellow moong dal khichdi with pure desi ghee, cumin potatoes, papad, curd & achaar", "12:30 PM - 02:30 PM", "08:30 AM", false);
        saveMenuItem(prop, DayOfWeek.SATURDAY, MealType.SNACKS, "Live Pani Puri & Chaat Counter", "Fresh street style gol gappas with sweet date-tamarind water and spicy mint water", "05:00 PM - 06:30 PM", "03:00 PM", true);
        saveMenuItem(prop, DayOfWeek.SATURDAY, MealType.DINNER, "Matar Paneer, Butter Naans & Rice Kheer", "Sweet green peas and soft paneer in rich onion-tomato sauce, butter naans, jeera rice & warm kheer", "08:00 PM - 10:30 PM", "05:00 PM", true);

        // SUNDAY
        saveMenuItem(prop, DayOfWeek.SUNDAY, MealType.BREAKFAST, "Weekend Special Pancakes & Fresh Fruit Bowl", "Fluffy buttermilk pancakes with honey, scrambled eggs, seasonal fresh cut fruits & juice", "08:30 AM - 11:00 AM", "10:00 PM (Prev Night)", true);
        saveMenuItem(prop, DayOfWeek.SUNDAY, MealType.LUNCH, "Grand Sunday Thali & Shahi Paneer", "Royal Shahi Paneer, Dal Maharani, Kashmiri Dum Aloo, Peas Pulao, Pooris, Raita & Rasgulla", "01:00 PM - 03:00 PM", "09:00 AM", true);
        saveMenuItem(prop, DayOfWeek.SUNDAY, MealType.SNACKS, "Grilled Corn Cheese Sandwich & Cold Coffee", "Crisp toasted sweet corn and cheese sandwiches with thick blended cold coffee", "05:00 PM - 06:30 PM", "03:00 PM", false);
        saveMenuItem(prop, DayOfWeek.SUNDAY, MealType.DINNER, "Light Palak Dal, Steamed Rice & Curd", "Detox light Sunday dinner: garlic spinach dal, hot steamed rice, roasted papad & fresh curd", "08:00 PM - 10:15 PM", "05:00 PM", false);
    }

    private void saveMenuItem(Property prop, DayOfWeek day, MealType type, String title, String desc, String timings, String cutoff, boolean isSpecial) {
        FoodMenu menu = new FoodMenu(prop, day, type, title, desc, timings, cutoff, isSpecial);
        foodMenuRepository.save(menu);
    }

    private Room createRoom(Property property, String roomNum, int floor, String roomType, BigDecimal rent, boolean bath, boolean ac, boolean balcony) {
        Room r = new Room(property, roomNum, floor, roomType, rent);
        r.setHasAttachedBathroom(bath);
        r.setHasAirConditioner(ac);
        r.setHasBalcony(balcony);
        return roomRepository.save(r);
    }

    private Bed createBed(Room room, Property property, String bedCode, BigDecimal rent) {
        Bed b = new Bed(room, property, bedCode, rent);
        return bedRepository.save(b);
    }

    private BedAllocation createTenantWithAllocation(Property property,
                                                     Bed bed,
                                                     String name,
                                                     String phone,
                                                     String email,
                                                     String gender,
                                                     String status,
                                                     String emName,
                                                     String emPhone,
                                                     String idType,
                                                     String idNum,
                                                     LocalDate checkIn,
                                                     BigDecimal rent,
                                                     BigDecimal deposit) {
        Tenant tenant = new Tenant(property, name, phone, email, gender);
        tenant.setTenantStatus(status);
        tenant.setEmergencyContactName(emName);
        tenant.setEmergencyContactPhone(emPhone);
        tenant.setIdProofType(idType);
        tenant.setIdProofNumber(idNum);
        tenant.setPermanentAddress("Bengaluru, Karnataka");
        tenant = tenantRepository.save(tenant);

        BedAllocation alloc = new BedAllocation(tenant, bed, property, checkIn, rent, deposit);
        alloc = allocationRepository.save(alloc);

        bed.setStatus("OCCUPIED");
        bedRepository.save(bed);
        return alloc;
    }

    private void createInvoiceWithPayment(Property prop, BedAllocation alloc, String invNum, String monthYear, BigDecimal rent, BigDecimal paid, String status, String payMethod, String ref) {
        RentInvoice inv = new RentInvoice();
        inv.setProperty(prop);
        inv.setTenant(alloc.getTenant());
        inv.setAllocation(alloc);
        inv.setInvoiceNumber(invNum);
        inv.setBillingMonthYear(monthYear);
        inv.setBaseRent(rent);
        inv.setTotalAmount(rent);
        inv.setPaidAmount(paid);
        inv.setDueDate(LocalDate.of(2026, 10, 5));
        inv.setStatus(status);

        if ("OVERDUE".equalsIgnoreCase(status)) {
            inv.setLateFee(new BigDecimal("500.00"));
            inv.setTotalAmount(rent.add(new BigDecimal("500.00")));
            inv.setDueDate(LocalDate.of(2026, 10, 1));
        }

        inv = invoiceRepository.save(inv);

        if (paid.compareTo(BigDecimal.ZERO) > 0) {
            Payment p = new Payment(prop, alloc.getTenant(), inv, "PAY-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 1000), paid, payMethod);
            p.setPaymentGatewayRef(ref);
            paymentRepository.save(p);
        }
    }
}
