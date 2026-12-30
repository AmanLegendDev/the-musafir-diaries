import { revalidatePath } from "next/cache";
import { isAdmin, unauthorized } from "@/lib/access";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Testimonial from "@/models/testimonial.model";
import { testimonialSchema } from "@/lib/validations/testimonial";

/* -------------------------------------------------------------------------- */
/* GET                                                                        */
/* -------------------------------------------------------------------------- */

export async function GET() {
  if (!(await isAdmin())) return unauthorized();

  try {
    await connectDB();

    const testimonials = await Testimonial.find({})
      .select("-__v")
      .sort({
        featured: -1,
        order: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: testimonials,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("GET TESTIMONIALS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch testimonials.",
      },
      {
        status: 500,
      }
    );
  }
}

/* -------------------------------------------------------------------------- */
/* POST                                                                       */
/* -------------------------------------------------------------------------- */

export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();

  try {
    await connectDB();

    const body = await req.json();

    const parsed = testimonialSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: parsed.error.flatten(),
        },
        {
          status: 400,
        }
      );
    }

    const testimonial = await Testimonial.create(parsed.data);

    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      {
        success: true,
        message: "Testimonial created successfully.",
        data: testimonial,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("CREATE TESTIMONIAL ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create testimonial.",
      },
      {
        status: 500,
      }
    );
  }
}