import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";

import { connectDB } from "../src/lib/mongodb";
import { seedEmployees } from "../src/lib/seed/employees";
import { Employee } from "../src/models/Employee";
import { hashPassword } from "../src/services/auth.service";
import { normalizePhoneNumber } from "../src/validations/auth";

function loadLocalEnv() {
  const envPaths = [".env", ".env.local"].map((fileName) =>
    resolve(process.cwd(), fileName),
  );

  for (const envPath of envPaths) {
    if (!existsSync(envPath)) {
      continue;
    }

    const envFile = readFileSync(envPath, "utf8");

    for (const line of envFile.split("\n")) {
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith("#")) {
        continue;
      }

      const [key, ...valueParts] = trimmedLine.split("=");
      const value = valueParts.join("=").trim().replace(/^["']|["']$/g, "");

      process.env[key.trim()] = value;
    }
  }
}

async function seed() {
  loadLocalEnv();
  await connectDB();

  for (const seedEmployee of seedEmployees) {
    const phoneNumber = normalizePhoneNumber(seedEmployee.phoneNumber);
    const passwordHash = await hashPassword(seedEmployee.password);
    const existingEmployeeFilter = seedEmployee.email
      ? {
          $or: [{ phoneNumber }, { email: seedEmployee.email }],
        }
      : { phoneNumber };

    await Employee.updateOne(
      existingEmployeeFilter,
      {
        $set: {
          name: seedEmployee.name,
          phoneNumber,
          email: seedEmployee.email,
          passwordHash,
          role: seedEmployee.role,
          shiftStartTime: seedEmployee.shiftStartTime,
          isActive: true,
        },
      },
      { upsert: true },
    );

    console.log(`Seeded ${seedEmployee.name} (${phoneNumber})`);
  }
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    console.log("Employee seed completed.");
  })
  .catch(async (error) => {
    console.error("Employee seed failed", error);
    await mongoose.disconnect();
    process.exit(1);
  });
