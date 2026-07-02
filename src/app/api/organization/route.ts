import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
    console.log("Received organization creation request");

    try {
        const session = await getSession();
        const userId = session?.userId;

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Authentication required" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { role: true },
        });
        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            );
        }

        // Restrict organization creation to ADMIN users
        if (user.role.name !== "ADMIN") {
            return NextResponse.json(
                { success: false, error: "Only ADMIN users can create organizations" },
                { status: 403 }
            );
        }

        const { name } = await req.json();

        // Validate required fields
        if (!name) {
            return NextResponse.json(
                { success: false, error: "Missing required field: name" },
                { status: 400 }
            );
        }

        // Check if organization name is unique
        const existingOrg = await prisma.organization.findUnique({
            where: { name },
        });
        if (existingOrg) {
            return NextResponse.json(
                { success: false, error: "Organization name already exists" },
                { status: 400 }
            );
        }

        // Create organization and connect the user
        const organization = await prisma.organization.create({
            data: {
                name,
                users: {
                    connect: { id: userId },
                },
            },
        });

        return NextResponse.json(
            {
                success: true,
                data: {
                    id: organization.id,
                    name: organization.name,
                    createdAt: organization.createdAt,
                    updatedAt: organization.updatedAt,
                },
                message: "Organization created successfully",
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        return NextResponse.json(
            {
                success: false,
                error: "Internal server error",
                details: typeof error === "object" && error !== null && "message" in error ? (error as { message: string }).message : String(error),
            },
            { status: 500 }
        );
    }
}
