import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// নতুন মেনু ডাটা (সকাল: ৩০৳, দুপুর: ৬০৳, রাত: ৩০৳)
const DEFAULT_MENU_ITEMS = [
  // ১. সকালের খাবার (Breakfast - ৳30)
  {
    nameBn: "ভুনা খিচুড়ি + ডিম",
    price: 30,
    mealSlot: "REGULAR_BREAKFAST_KHICHURI",
    isAvailable: true,
  },
  {
    nameBn: "পরোটা + ডাল",
    price: 30,
    mealSlot: "REGULAR_BREAKFAST_PARATHA",
    isAvailable: true,
  },
  {
    nameBn: "খিচুড়ি + ভর্তা",
    price: 30,
    mealSlot: "REGULAR_BREAKFAST_BHARTA",
    isAvailable: true,
  },

  // ২. দুপুরের খাবার (Lunch - ৳60)
  {
    nameBn: "মাছ + ভাত + ডাল",
    price: 60,
    mealSlot: "REGULAR_LUNCH_FISH",
    isAvailable: true,
  },
  {
    nameBn: "মুরগি + ভাত + সবজি",
    price: 60,
    mealSlot: "REGULAR_LUNCH_CHICKEN",
    isAvailable: true,
  },
  {
    nameBn: "ডিম ভুনা + ভাত + ডাল",
    price: 60,
    mealSlot: "REGULAR_LUNCH_EGG",
    isAvailable: true,
  },
  {
    nameBn: "শুক্রবার স্পেশাল: চিকেন বিরিয়ানি + সালাদ",
    price: 60,
    mealSlot: "REGULAR_FRIDAY_SPECIAL",
    isAvailable: true,
  },

  // ৩. রাতের খাবার (Dinner - ৳30)
  {
    nameBn: "ভাত + সবজি বা ঘাঁটি",
    price: 30,
    mealSlot: "REGULAR_DINNER_VEG",
    isAvailable: true,
  },
  {
    nameBn: "খিচুড়ি + ডিম ভাজা",
    price: 30,
    mealSlot: "REGULAR_DINNER_KHICHURI",
    isAvailable: true,
  },
  {
    nameBn: "ভাত + মাছ ঘাঁটি",
    price: 30,
    mealSlot: "REGULAR_DINNER_FISH_GHATI",
    isAvailable: true,
  },
  {
    nameBn: "ভাত + ডিম ভাজি ঝোল",
    price: 30,
    mealSlot: "REGULAR_DINNER_EGG_CURRY",
    isAvailable: true,
  },

  // ৪. অতিরিক্ত খাবার (EXTRA_ADDON)
  {
    nameBn: "অতিরিক্ত সাদা ভাত",
    price: 15,
    mealSlot: "EXTRA_ADDON",
    isAvailable: true,
  },
  {
    nameBn: "ডিম পোচ / ওমলেট",
    price: 20,
    mealSlot: "EXTRA_ADDON",
    isAvailable: true,
  },
  {
    nameBn: "স্পেশাল আলু ভর্তা",
    price: 10,
    mealSlot: "EXTRA_ADDON",
    isAvailable: true,
  },
  {
    nameBn: "ঘন মসুর ডাল বাটি",
    price: 15,
    mealSlot: "EXTRA_ADDON",
    isAvailable: true,
  },
  {
    nameBn: "শসা ও লেবুর ফ্রেশ সালাদ",
    price: 10,
    mealSlot: "EXTRA_ADDON",
    isAvailable: true,
  },

  // ৫. কাস্টম প্লেটের খাবার (CUSTOM)
  {
    nameBn: "ভাত (Plain Rice)",
    price: 15,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
  {
    nameBn: "মাছের ঝোল",
    price: 35,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
  {
    nameBn: "মুরগির মাংস",
    price: 40,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
  {
    nameBn: "ডাল + সবজি",
    price: 15,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
  {
    nameBn: "ডিম ভুনা / ভাজি",
    price: 20,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
  {
    nameBn: "আলু ভর্তা",
    price: 10,
    mealSlot: "CUSTOM",
    isAvailable: true,
  },
];

export async function GET() {
  try {
    let items = await prisma.menuItem.findMany({
      orderBy: { price: "asc" },
    });

    if (items.length === 0) {
      for (const item of DEFAULT_MENU_ITEMS) {
        await prisma.menuItem.create({ data: item });
      }
      items = await prisma.menuItem.findMany();
    }

    return NextResponse.json(items);
  } catch (error) {
    console.error("Menu fetch error:", error);
    return NextResponse.json({ error: "মেনু লোড করা যায়নি।" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // ডাটাবেজ ফোর্স রিসেট করার সুবিধা (যদি প্রয়োজন হয়)
    if (body.action === "RESET_DEFAULT_MENU") {
      await prisma.menuItem.deleteMany({});
      for (const item of DEFAULT_MENU_ITEMS) {
        await prisma.menuItem.create({ data: item });
      }
      const resetItems = await prisma.menuItem.findMany();
      return NextResponse.json({
        message: "মেনু সফলভাবে আপডেট হয়েছে!",
        items: resetItems,
      });
    }

    const { nameBn, price, mealSlot } = body;
    if (!nameBn || !price) {
      return NextResponse.json(
        { error: "খাবারের নাম ও দাম আবশ্যক!" },
        { status: 400 },
      );
    }

    const newItem = await prisma.menuItem.create({
      data: {
        nameBn,
        price: parseFloat(price),
        mealSlot: mealSlot || "CUSTOM",
        isAvailable: true,
      },
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "খাবার যোগ করা যায়নি।" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, nameBn, price, isAvailable } = body;

    const updatedItem = await prisma.menuItem.update({
      where: { id },
      data: {
        ...(nameBn !== undefined && { nameBn: String(nameBn) }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(isAvailable !== undefined && { isAvailable: Boolean(isAvailable) }),
      },
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    return NextResponse.json(
      { error: "আপডেট করা সম্ভব হয়নি।" },
      { status: 500 },
    );
  }
}
