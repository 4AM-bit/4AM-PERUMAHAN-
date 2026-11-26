import { z } from 'zod';

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(80, 'Nama lengkap maksimal 80 karakter.'),
  email: z
    .string()
    .trim()
    .email('Masukkan alamat email yang valid.'),
  phone: z
    .string()
    .trim()
    .min(10, 'Nomor WhatsApp minimal 10 digit.')
    .max(16, 'Nomor WhatsApp maksimal 16 digit.')
    .regex(/^[0-9+\-\s]+$/, 'Nomor WhatsApp hanya boleh berisi angka, spasi, atau tanda +.'),
  projectInterest: z.string().min(1, 'Pilih proyek yang diminati.'),
  topic: z.string().min(1, 'Pilih tujuan pertanyaan Anda.'),
  message: z
    .string()
    .trim()
    .min(15, 'Pesan minimal 15 karakter agar tim kami dapat membantu dengan tepat.')
    .max(1000, 'Pesan maksimal 1000 karakter.'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
