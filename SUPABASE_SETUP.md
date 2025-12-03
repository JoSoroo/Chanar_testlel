# Supabase Тохиргоо - Email Confirmation Алгасах

## Алхам 1: Email Confirmation Идэвхгүй Болгох

1. **Supabase Dashboard** руу нэвтрэх
2. **Authentication** → **Settings** сонгох
3. **"Email Auth"** хэсэгт:
   - ✅ **"Enable email confirmations"** → **OFF** (унтраах)
   - ✅ **"Secure email change"** → **OFF** (хөгжүүлэлтийн хувьд)

## Алхам 2: Email Уникаль Байдлыг Шалгах

Supabase нь автоматаар email-ийг unique (давтагдахгүй) болгож байдаг. Database дээр email нь unique constraint байдаг тул нэг email зөвхөн нэг удаа бүртгэгдэнэ.

### Шалгах:
1. **Database** → **Tables** → **auth.users** хүснэгт
2. Email column нь unique constraint-тэй байх ёстой

## Алхам 3: Auto-Confirm Тохиргоо (Хөгжүүлэлтийн хувьд)

Хэрэв "Auto Confirm" сонголт байвал:
1. **Authentication** → **Settings** → **Email Auth**
2. **"Auto Confirm"** → **ON** (идэвхжүүлэх)

Эсвэл SQL ашиглан:

```sql
-- Supabase SQL Editor дээр ажиллуулах
UPDATE auth.config 
SET enable_signup = true, 
    enable_email_confirmations = false;
```

## Алхам 4: Тест Хийх

1. Бүртгэл үүсгэх (email confirmation шаардлагагүй)
2. Ижил email-ээр дахин бүртгэх оролдлого хийх → "Энэ email хаяг аль хэдийн бүртгэгдсэн байна" алдаа гарах ёстой

## Анхаарах Зүйлс

- ✅ **Development**: Email confirmation идэвхгүй болгох
- ⚠️ **Production**: Email confirmation идэвхжүүлэх (аюулгүй байдлын үүднээс)
- ✅ Email нь автоматаар unique байдаг (Supabase-ийн default тохиргоо)

