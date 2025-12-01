import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { faker } from '@faker-js/faker';
import UserModel, { type IUser } from '../models/user.ts';
import PatientModel, { type IPatient } from '../models/patient.ts';
import TokenModel, { type IToken, type PaymentStatus, type TokenStatus } from '../models/token.ts';
import PrescriptionModel, { type IPrescription } from '../models/prescription.ts';
import bcrypt from 'bcryptjs';


const SEED_CONFIG = {
    NUM_PATIENTS: 100,
    NUM_TOKENS: 80,
    NUM_PRESCRIPTIONS: 50,
    NUM_DOCTORS: 15,
    NUM_RECEPTIONISTS: 10,
};

/**
 * Creates a new Mongoose ObjectId for foreign key references.
 */
const newObjectId = () => new Types.ObjectId();

/**
 * Generates initial User records. Returns objects with assigned _id for referencing.
 */
async function generateUsers(): Promise<IUser[]> {
    const users: IUser[] = [];

    // Doctors
    for (let i = 0; i < SEED_CONFIG.NUM_DOCTORS; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();

        const password = 'Password123!';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        users.push({
            // Mongoose insertMany needs the _id field explicitly if we want to reference it immediately
            _id: newObjectId(), 
            email: i === 0 ? 'doctor@gmail.com' : faker.internet.email({ firstName, lastName, provider: 'clinic.com' }).toLowerCase(),
            passwordHash,
            userRole: 'Doctor',
            fullName: `Dr. ${firstName} ${lastName}`,
            avatarUrl: faker.image.avatar(),
            description: faker.lorem.sentence({ min: 10, max: 120 }),
            createdAt: faker.date.past({ years: 5 }),
            lastLogin: faker.date.recent(),
        } as unknown as IUser);
    }

    // Receptionists
    for (let i = 0; i < SEED_CONFIG.NUM_RECEPTIONISTS; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();

        const password = 'Password123!';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        users.push({
            _id: newObjectId(), 
            email: i === 0 ? 'recep@gmail.com' : faker.internet.email({ firstName, lastName, provider: 'clinic.com' }).toLowerCase(),
            passwordHash,
            userRole: 'Receptionist',
            fullName: `${firstName} ${lastName}`,
            avatarUrl: faker.image.avatar(),
            description: undefined,
            createdAt: faker.date.past({ years: 2 }),
            lastLogin: faker.date.recent(),
        } as unknown as IUser);
    }
    
    return users;
}

/**
 * Generates Patient records.
 */
function generatePatients(): IPatient[] {
    const patients: IPatient[] = [];
    for (let i = 0; i < SEED_CONFIG.NUM_PATIENTS; i++) {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        patients.push({
            _id: newObjectId(),
            firstName: firstName,
            lastName: lastName,
            contactNumber: faker.phone.number(),
            dateOfBirth: faker.date.birthdate({ min: 1, max: 80, mode: 'age' }),
            address: faker.location.streetAddress(true),
            registeredAt: faker.date.recent({ days: 365 }),
        } as unknown as IPatient);
    }
    return patients;
}

/**
 * Generates Token records, linking them to Patients and Users.
 */
function generateTokens(patients: IPatient[], users: IUser[]): IToken[] {
    const tokens: IToken[] = [];
    const doctors = users.filter(u => u.userRole === 'Doctor');
    const receptionists = users.filter(u => u.userRole === 'Receptionist');

    for (let i = 0; i < SEED_CONFIG.NUM_TOKENS; i++) {
        const patient = faker.helpers.arrayElement(patients);
        const doctor = faker.helpers.arrayElement(doctors);
        const receptionist = faker.helpers.arrayElement(receptionists);

        const assignedAt = faker.date.recent({ days: 90 });
        const status: TokenStatus = faker.helpers.arrayElement(['Completed', 'Completed', 'Waiting', 'In Consultation']);
        let startedConsultationAt: Date | undefined = undefined;
        let completedConsultationAt: Date | undefined = undefined;
        let paymentStatus: PaymentStatus = 'Pending';
        let totalAmount = faker.number.float({ min: 75, max: 250, fractionDigits: 2 });
        let billerRef: Types.ObjectId | undefined = undefined;

        if (status !== 'Waiting') {
            // Consultation starts shortly after assignment
            startedConsultationAt = faker.date.soon({ days: 1, refDate: assignedAt });
            if (status === 'Completed') {
                // Consultation completes shortly after starting
                completedConsultationAt = faker.date.soon({ refDate: startedConsultationAt });
                paymentStatus = faker.helpers.arrayElement(['Paid', 'Paid', 'Waived']);
                billerRef = faker.helpers.arrayElement(receptionists)._id as Types.ObjectId;
            }
        }
        
        tokens.push({
            _id: newObjectId(),
            patientRef: patient._id,
            receptionistRef: receptionist._id,
            doctorRef: doctor._id,
            assignedAt: assignedAt,
            status: status,
            startedConsultationAt: startedConsultationAt,
            completedConsultationAt: completedConsultationAt,
            paymentStatus: paymentStatus,
            totalAmount: totalAmount,
            billerRef: billerRef,
        } as unknown as IToken);
    }
    return tokens;
}

/**
 * Generates Prescription records, linking them to a subset of 'Completed' Tokens.
 */
function generatePrescriptions(tokens: IToken[], doctors: IUser[]): IPrescription[] {
    const prescriptions: IPrescription[] = [];
    
    // Only link prescriptions to tokens that were completed
    const completedTokens = tokens.filter(t => t.status === 'Completed');
    
    // Use a subset of completed tokens for prescriptions
    const tokensWithPrescriptions = faker.helpers.arrayElements(
        completedTokens, 
        Math.min(SEED_CONFIG.NUM_PRESCRIPTIONS, completedTokens.length)
    );

    for (const token of tokensWithPrescriptions) {
        // Find the doctor who wrote the prescription (the one assigned to the token)
        const doctor = doctors.find(d => d._id.equals(token.doctorRef));

        if (doctor) {
            prescriptions.push({
                _id: newObjectId(),
                tokenRef: token._id,
                doctorRef: doctor._id,
                prescriptionDetails: faker.lorem.paragraph({ min: 2, max: 4 }),
                datePrescribed: token.completedConsultationAt || faker.date.recent(),
            } as unknown as IPrescription);
        }
    }
    return prescriptions;
}

// --- 3. DATABASE CONNECTION AND INSERTION ---

export async function seedDatabase() {
    try {
        console.log('\n--- Generating Interconnected Data ---');
        const users = await generateUsers();
        const patients = generatePatients();
        const doctors = users.filter(u => u.userRole === 'Doctor');
        const tokens = generateTokens(patients, users);
        const prescriptions = generatePrescriptions(tokens, doctors);

        console.log('\n--- Inserting Users... ---');
        await UserModel.insertMany(users);
        console.log(`Inserted ${users.length} Users.`);

        console.log('--- Inserting Patients... ---');
        await PatientModel.insertMany(patients);
        console.log(`Inserted ${patients.length} Patients.`);

        console.log('--- Inserting Tokens (Depends on Users, Patients)... ---');
        await TokenModel.insertMany(tokens);
        console.log(`Inserted ${tokens.length} Tokens.`);

        console.log('--- Inserting Prescriptions (Depends on Tokens, Doctors)... ---');
        await PrescriptionModel.insertMany(prescriptions);
        console.log(`Inserted ${prescriptions.length} Prescriptions.`);


        console.log('\n✅ Database Seeding Complete!');

    } catch (error) {
        console.error('\n❌ Seeding Failed:', error);
    }
}
