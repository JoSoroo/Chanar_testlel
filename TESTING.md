# Тестлэлийн Баримт Бичиг

## Агуулга

1. [Тестлэлийн Төрлүүд](#тестлэлийн-төрлүүд)
2. [Тест Ажиллуулах](#тест-ажиллуулах)
3. [Test Cases](#test-cases)
4. [Coverage](#coverage)

## Тестлэлийн Төрлүүд

### 1. Unit Testing (Цагаан хайрцаг тестлэл)

**Файл**: `__tests__/unit/validation.test.ts`

**Зорилго**: Нэг функцийг бусдаас тусгаарлаж зөв ажиллаж байгаа эсэхийг шалгах

**Жишээ**: `isValidPassword`, `isValidEmail`, `isValidTitle` функцүүд

**Branch Coverage**: 100%

```bash
npm test -- validation.test.ts
```

### 2. Component Testing

**Файл**: 
- `__tests__/components/DiaryForm.test.tsx`
- `__tests__/components/LoginForm.test.tsx`
- `__tests__/components/DiaryList.test.tsx`

**Зорилго**: React компонентуудыг тестлэх

**Жишээ**:
- Form талбарууд зөв render хийгдэж байна уу?
- Submit хийхэд API зөв дуудагдсан уу?
- Алдаа гарсан үед алдаа мессеж үзүүлж байна уу?

```bash
npm test -- components
```

### 3. Black-box Testing (Хар хайрцаг тестлэл)

**Файл**: `__tests__/components/LoginForm.test.tsx`

**Зорилго**: Системийн дотоод кодыг мэдэхгүй, зөвхөн оролт/гаралтаар тестлэх

**Equivalence Partitioning**:
- ✅ Зөв email + зөв нууц үг → login success
- ❌ Зөв email + буруу нууц үг → error
- ❌ Буруу format-той email → validation error
- ❌ Хоосон талбарууд → required error

### 4. White-box Testing (Цагаан хайрцаг тестлэл)

**Файл**: `__tests__/unit/validation.test.ts`

**Зорилго**: Системийн кодын дотоод бүтэц, салбар (branch), нөхцөл бүрийг харж тестлэх

**Жишээ**: `isValidPassword` функц
- Test 1: `password = ""` → `false` (1-р if салбар)
- Test 2: `password = "abc"` → `false` (2-р if салбар)
- Test 3: `password = "password123"` → `true` (return true салбар)

### 5. Integration Testing

**Файл**: `__tests__/integration/system.test.ts`

**Зорилго**: Олон функц хамтдаа ажиллаж байгаа эсэхийг шалгах

**Scenario**:
1. Шинэ хэрэглэгч бүртгүүлэх (TC1)
2. Бүртгүүлсэн хэрэглэгчээр нэвтрэх (TC3)
3. 3 өөр өдрийн тэмдэглэл үүсгэх (TC5)
4. 1 тэмдэглэлийг засварлах (TC7)
5. Нэг тэмдэглэлийг устгах (TC8)
6. Нэвтрээгүй үед /diary руу шууд орж үзэх (TC9)
7. Logout хийж дахин login хийнэ

### 6. Regression Testing (Регрессийн тестлэл)

**Файл**: `__tests__/regression/regression.test.ts`

**Зорилго**: Шинэ функц нэмснээр өмнөх функцууд эвдэгдээгүй гэдгийг батлах

**Шинэ функц**: "Тэмдэглэл хайх" (search)

**Дахин тестлэх test cases**:
- ✅ TC3 (Login)
- ✅ TC5 (Create diary)
- ✅ TC7 (Edit diary)
- ✅ TC8 (Delete diary)
- ✅ TC13 (List diary)
- ✅ TC15 (Search - шинэ)

## Тест Ажиллуулах

### Бүх тест ажиллуулах

```bash
npm test
```

### Watch mode (өөрчлөлт хийхэд автоматаар тест ажиллуулах)

```bash
npm run test:watch
```

### Coverage харах

```bash
npm run test:coverage
```

### Тодорхой тест ажиллуулах

```bash
# Unit test
npm test -- validation.test.ts

# Component test
npm test -- DiaryForm.test.tsx

# Integration test
npm test -- system.test.ts

# Regression test
npm test -- regression.test.ts
```

## Test Cases

### TC1: Бүртгүүлэх (Register)
- ✅ Email, нэр, нууц үг оруулах
- ✅ Email давтагдахгүй байх
- ✅ Нууц үгийн урт хамгийн багадаа 8 тэмдэгт

### TC3: Нэвтрэх (Login)
- ✅ Email + нууц үг-өөр нэвтрэх
- ✅ Буруу email/нууц үг оруулахад алдаа мессеж
- ✅ Амжилттай нэвтэрвэл /diary руу шилжих

### TC5: Тэмдэглэл үүсгэх (Create Diary)
- ✅ Гарчиг, агуулга, огноо оруулах
- ✅ Гарчиг хоосон байж болохгүй
- ✅ Тэмдэглэл зөвхөн тухайн хэрэглэгчтэй холбогдсон байх

### TC7: Тэмдэглэл засах (Edit Diary)
- ✅ Зөвхөн өөрийн тэмдэглэлээ засварлах
- ✅ Засварласан огноо, агуулга хадгалагдах

### TC8: Тэмдэглэл устгах (Delete Diary)
- ✅ Тэмдэглэлийг устгах боломжтой

### TC9: Нэвтрээгүй хэрэглэгч
- ✅ Нэвтрээгүй үед /diary руу шууд орж үзэх → /login руу redirect

### TC13: Тэмдэглэлийн жагсаалт (List Diary)
- ✅ Үүсгэсэн тэмдэглэлээ харах

### TC15: Тэмдэглэл хайх (Search) - Шинэ
- ✅ Гарчгаар хайх
- ✅ Агуулгаар хайх
- ✅ Огноогоор хайх
- ✅ Case insensitive search
- ✅ Хоосон search → бүх тэмдэглэл харуулах

## Coverage

### Coverage зорилго

- **Unit Tests**: 100% branch coverage
- **Component Tests**: Бүх компонентууд тестлэгдсэн
- **Integration Tests**: Бүх use case-ууд тестлэгдсэн

### Coverage харах

```bash
npm run test:coverage
```

Coverage report `coverage/` хавтас дээр үүснэ.

## Тестлэлийн Бүтэц

```
__tests__/
├── unit/
│   └── validation.test.ts          # Unit tests (White-box)
├── components/
│   ├── DiaryForm.test.tsx          # Component tests
│   ├── LoginForm.test.tsx          # Component tests (Black-box)
│   └── DiaryList.test.tsx          # Component tests (Search)
├── integration/
│   └── system.test.ts              # System/Integration tests
└── regression/
    └── regression.test.ts          # Regression tests
```

## Технологиуд

- **Jest**: Test runner
- **React Testing Library**: Component testing
- **@testing-library/user-event**: User interaction simulation
- **ts-jest**: TypeScript support

## Анхаарах Зүйлс

1. **Mock**: Supabase client-ийг mock хийсэн (тестлэлтийн хувьд)
2. **Isolation**: Тест бүр бие даасан байх ёстой
3. **Cleanup**: `beforeEach` дээр mock-уудыг цэвэрлэх
4. **Coverage**: Бүх branch-уудыг тестлэх

