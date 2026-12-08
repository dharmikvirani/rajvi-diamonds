import { NextRequest, NextResponse } from 'next/server';
import { validateInquiryForm } from '@/lib/validations';
import { submitInquiry } from '@/lib/db';
import { consumeRequestLimit } from '@/lib/request-security';

export async function POST(request: NextRequest) {
  try {
    if (!await consumeRequestLimit(request, 'inquiry', 5)) {
      return NextResponse.json(
        { success: false, error: 'Rate limit reached. Please wait a minute before submitting another inquiry.' },
        { status: 429 }
      );
    }

    // 2. Parse payload
    const body = await request.json();

    // 3. Server-side validation
    const validation = validateInquiryForm(body);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          errors: validation.errors,
          error: Object.values(validation.errors)[0] || 'Invalid submission data.',
        },
        { status: 400 }
      );
    }

    // 4. Save to database
    const savedInquiry = await submitInquiry({
      full_name: body.fullName.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone.trim(),
      company_name: body.companyName?.trim() || null,
      inquiry_type: body.inquiryType,
      diamond_id: body.diamondId || null,
      diamond_name: body.diamondName?.trim() || undefined,
      selected_size: body.selectedSize?.trim() || null,
      selected_color: body.selectedColor?.trim() || null,
      selected_clarity: body.selectedClarity?.trim() || null,
      message: body.message.trim(),
    });

    return NextResponse.json({
      success: true,
      message: 'Inquiry received successfully. Our team will contact you shortly.',
      inquiryId: savedInquiry.id,
    });
  } catch (error: any) {
    console.error('Inquiry submission error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process inquiry. Please try contacting us directly via WhatsApp.',
      },
      { status: 500 }
    );
  }
}
