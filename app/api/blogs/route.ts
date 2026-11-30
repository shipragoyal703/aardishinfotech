
import { NextRequest, NextResponse } from "next/server";
import { fetchAPI } from "@/lib/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page") || 1);
    const perPage = 9;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 10000
    ) {
      return NextResponse.json(
        { message: "Invalid page number" },
        { status: 400 }
      );
    }

    const blogs = await fetchAPI(
      `/wp/v2/posts?per_page=${perPage}&page=${page}&_embed`
    );

    return NextResponse.json(blogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);

    return NextResponse.json(
      { message: "Unable to fetch blogs" },
      { status: 500 }
    );
  }
}
