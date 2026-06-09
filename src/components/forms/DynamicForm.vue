<script setup lang="ts">
import { computed, reactive, watch } from 'vue';

const props = defineProps<{
  fields: string[];
  modelValue: Record<string, unknown>;
  readonlyFields?: string[];
  helperTexts?: Record<string, string>;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: Record<string, unknown>] }>();
const form = reactive<Record<string, unknown>>({ ...props.modelValue });
const dateInputValues = reactive<Record<string, string>>({});
const datePickerFields = [
  'letter_date',
  'letter_date_text',
  'offering_date',
  'start_work_date',
  'approval_letter_date',
  'joining_date',
  'approval_date',
  'contract_start_date',
  'contract_end_date',
  'employee_birth_date',
  'intern_birth_date',
];
const currencyFields = [
  'basic_salary_and_allowance_total',
  'basic_salary',
  'transport_allowance',
  'health_allowance',
  'position_allowance',
  'communication_allowance',
  'operational_allowance',
  'spouse_allowance',
  'child_allowance_1',
  'child_allowance_2',
  'child_allowance_3',
  'insurance_allowance_total',
  'bpjs_health_1_percent',
  'jht_2_percent',
  'jp_1_percent',
  'total_basic_salary_and_allowance',
  'additional_income_total',
  'bpjs_health_employee',
  'jht_employee',
  'jp_employee',
  'transport_rental',
  'meal_allowance',
  'overtime_workday',
  'overtime_non_workday',
  'infrastructure_rental',
  'attendance_bonus',
  'kpi_bonus',
  'deduction_total',
  'pph_deduction',
  'trial_deduction',
  'bpjs_health_deduction_1_percent',
  'jht_deduction_2_percent',
  'jp_deduction_1_percent',
  'total_net_salary',
  'bpjs_health_deduction',
  'jht_deduction',
  'jp_deduction',
  'total_salary',
  'bpjs_health_company_4_percent',
  'jht_company_3_7_percent',
  'jp_company_2_percent',
  'jkk_company_0_24_percent',
  'jkm_company_0_3_percent',
  'total_company_bpjs_contribution',
  'bpjs_health_company',
  'jht_company',
  'jp_company',
  'jkk_company',
  'jkm_company',
  'total_company_bpjs',
  'overtime_workday_rate',
  'overtime_holiday_rate',
];
const monthNames = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const labels: Record<string, string> = {
  letter_number: 'Nomor surat',
  letter_sequence: 'Nomor Urut Surat',
  sequence_number: 'Sequence number',
  letter_type_code: 'Kode jenis surat',
  letter_category_code: 'Kode kategori surat',
  letter_month_roman: 'Bulan romawi surat',
  letter_year: 'Tahun surat',
  letter_date: 'Tanggal surat dibuat',
  letter_city: 'Kota surat dibuat',
  subject: 'Perihal',
  perihal: 'Perihal',
  menindaklanjuti: 'Menindaklanjuti',
  menimbang: 'Menimbang',
  mengingat: 'Mengingat',
  memutuskan: 'Memutuskan',
  recipient_name: 'Nama penerima',
  recipient_position: 'Jabatan penerima',
  recipient_division: 'Divisi penerima',
  recipient_address: 'Alamat penerima',
  employee_name: 'Nama karyawan',
  employee_nik: 'NIK karyawan',
  employee_id_number: 'No. KTP karyawan',
  employee_ktp: 'No. KTP karyawan',
  employee_birth_place: 'Tempat lahir karyawan',
  employee_birth_date: 'Tanggal lahir karyawan',
  employee_birth_place_date: 'Tempat/tanggal lahir karyawan',
  employee_address: 'Alamat karyawan',
  intern_name: 'Nama peserta magang',
  intern_nik: 'NIK peserta magang',
  intern_ktp: 'No. KTP peserta magang',
  intern_birth_place: 'Tempat lahir peserta magang',
  intern_birth_date: 'Tanggal lahir peserta magang',
  intern_birth_place_date: 'Tempat/tanggal lahir peserta magang',
  intern_address: 'Alamat peserta magang',
  position: 'Jabatan',
  department: 'Department',
  division: 'Divisi',
  project: 'Project',
  placement_location: 'Lokasi penempatan',
  working_days: 'Hari kerja',
  working_hours: 'Jam kerja',
  break_hours: 'Jam istirahat',
  weekend_policy: 'Kebijakan akhir pekan',
  unit_work: 'Unit kerja',
  signer_name: 'Nama penandatangan',
  signer_position: 'Jabatan penandatangan',
  signer_nik: 'NIK penandatangan',
  consideration_items: 'Menimbang',
  legal_basis_items: 'Mengingat',
  attention_items: 'Memperhatikan',
  decision_effective_date: 'Tanggal berlaku keputusan',
  contract_start_date: 'Tanggal mulai kontrak',
  contract_end_date: 'Tanggal akhir kontrak',
  employment_status: 'Status karyawan',
  unit_placement: 'Unit penempatan',
  basic_salary: 'Gaji pokok',
  transport_allowance: 'Tunjangan transportasi',
  health_allowance: 'Tunjangan kesehatan',
  position_allowance: 'Tunjangan jabatan',
  communication_allowance: 'Tunjangan komunikasi',
  operational_allowance: 'Tunjangan operasional',
  meal_allowance: 'Uang makan',
  salary_percentage: 'Persentase gaji',
  overtime_workday_rate: 'Lembur hari kerja',
  overtime_holiday_rate: 'Lembur hari libur',
  pasal_8_point_b_enabled: 'Poin b Pasal 8',
  pasal_8_point_b_text: 'Isi poin b Pasal 8',
  additional_benefits: 'Benefit tambahan',
  additional_notes: 'Catatan tambahan',
  known_by_name: 'Nama mengetahui',
  known_by_position: 'Jabatan mengetahui',
  letter_day: 'Hari surat dibuat',
  letter_day_name: 'Hari surat dibuat',
  letter_day_text: 'Bilangan tanggal surat',
  letter_date_text: 'Tanggal surat dibuat',
  letter_month_text: 'Bulan surat dibuat',
  letter_year_text: 'Tahun surat dibuat',
  offering_city: 'Kota offering',
  offering_date: 'Tanggal offering',
  candidate_name: 'Nama Kandidat',
  start_work_date: 'Tanggal mulai bekerja',
  subdivision: 'Subdivisi',
  contract_period: 'Periode kontrak',
  basic_salary_and_allowance_total: 'Gaji Pokok dan Tunjangan',
  spouse_allowance: 'Tunjangan istri',
  child_allowance_1: 'Tunjangan anak 1',
  child_allowance_2: 'Tunjangan anak 2',
  child_allowance_3: 'Tunjangan anak 3',
  insurance_allowance_total: 'Tunjangan Asuransi',
  bpjs_health_1_percent: 'BPJS Kesehatan 1%',
  jht_2_percent: 'Jaminan Hari Tua (JHT) 2%',
  jp_1_percent: 'Jaminan Pensiun (JP) 1%',
  total_basic_salary_and_allowance: 'Total Gaji Pokok & Tunjangan',
  bpjs_health_employee: 'BPJS kesehatan karyawan',
  jht_employee: 'JHT karyawan',
  jp_employee: 'JP karyawan',
  transport_rental: 'Sewa transportasi',
  overtime_workday: 'Lembur hari kerja',
  overtime_non_workday: 'Lembur non hari kerja',
  infrastructure_rental: 'Sewa infrastruktur',
  attendance_bonus: 'Pemantra absensi',
  kpi_bonus: 'Pemantra KPI',
  additional_income_total: 'Penambahan',
  deduction_total: 'Potongan',
  pph_deduction: 'Potongan PPH',
  trial_deduction: 'Potongan trial',
  bpjs_health_deduction_1_percent: 'Iuran BPJS Kesehatan 1%',
  jht_deduction_2_percent: 'Iuran Jaminan Hari Tua (JHT) 2%',
  jp_deduction_1_percent: 'Iuran Jaminan Pensiun (JP) 1%',
  total_net_salary: 'TOTAL GAJI YANG DITERIMA',
  bpjs_health_deduction: 'Potongan BPJS kesehatan',
  jht_deduction: 'Potongan JHT',
  jp_deduction: 'Potongan JP',
  total_salary: 'Total gaji diterima',
  bpjs_health_company_4_percent: 'BPJS Kesehatan 4%',
  jht_company_3_7_percent: 'Jaminan Hari Tua (JHT) 3.7%',
  jp_company_2_percent: 'Jaminan Pensiun (JP) 2%',
  jkk_company_0_24_percent: 'Jaminan Kecelakaan Kerja (JKK) 0.24%',
  jkm_company_0_3_percent: 'Jaminan Kematian (JKM) 0.3%',
  total_company_bpjs_contribution: 'Total Iuran BPJS dibayar Kantor',
  bpjs_health_company: 'BPJS kesehatan perusahaan',
  jht_company: 'JHT perusahaan',
  jp_company: 'JP perusahaan',
  jkk_company: 'JKK perusahaan',
  jkm_company: 'JKM perusahaan',
  total_company_bpjs: 'Total BPJS dibayar kantor',
  approval_letter_number: 'Nomor surat persetujuan',
  approval_letter_date: 'Tanggal surat persetujuan',
  candidate_decision: 'Keputusan kandidat',
  joining_date: 'Tanggal bergabung',
  approval_city: 'Kota persetujuan',
  approval_date: 'Tanggal persetujuan',
};

const hiddenFields = [
  'letter_day',
  'letter_day_name',
  'letter_day_text',
  'letter_date_text',
  'letter_month_text',
  'letter_year_text',
  'letter_number',
  'sequence_number',
  'letter_type_code',
  'letter_category_code',
  'letter_month_roman',
  'letter_year',
  'intern_birth_place_date',
];
const visibleFields = computed(() => props.fields.filter((field) => !hiddenFields.includes(field)));
const offeringSections = [
  {
    title: 'Nomor Surat',
    fields: ['letter_sequence', 'letter_date'],
  },
  {
    title: 'Informasi Kandidat',
    fields: ['offering_city', 'offering_date', 'candidate_name'],
  },
  {
    title: 'Informasi Penempatan',
    fields: ['position', 'employment_status', 'division', 'subdivision', 'start_work_date', 'placement_location', 'contract_period'],
  },
  {
    title: 'Gaji Pokok dan Tunjangan',
    fields: [
      'basic_salary_and_allowance_total',
      'basic_salary',
      'transport_allowance',
      'health_allowance',
      'position_allowance',
      'communication_allowance',
      'operational_allowance',
      'spouse_allowance',
      'child_allowance_1',
      'child_allowance_2',
      'child_allowance_3',
    ],
  },
  {
    title: 'Tunjangan Asuransi',
    fields: ['insurance_allowance_total', 'bpjs_health_1_percent', 'jht_2_percent', 'jp_1_percent', 'total_basic_salary_and_allowance'],
  },
  {
    title: 'Penambahan',
    fields: ['additional_income_total', 'transport_rental', 'meal_allowance', 'overtime_workday', 'overtime_non_workday', 'infrastructure_rental', 'attendance_bonus', 'kpi_bonus'],
  },
  {
    title: 'Potongan',
    fields: ['deduction_total', 'pph_deduction', 'trial_deduction', 'bpjs_health_deduction_1_percent', 'jht_deduction_2_percent', 'jp_deduction_1_percent', 'total_net_salary'],
  },
  {
    title: 'Info Tambahan - Iuran BPJS Dibayar Kantor',
    fields: ['bpjs_health_company_4_percent', 'jht_company_3_7_percent', 'jp_company_2_percent', 'jkk_company_0_24_percent', 'jkm_company_0_3_percent', 'total_company_bpjs_contribution'],
  },
  {
    title: 'Persetujuan Kandidat',
    fields: ['additional_notes', 'approval_letter_number', 'approval_letter_date', 'candidate_decision', 'joining_date', 'approval_city', 'approval_date'],
  },
];
const groupedFields = computed(() => {
  const isOfferingLetter = visibleFields.value.includes('candidate_name') && visibleFields.value.includes('approval_letter_number');
  if (!isOfferingLetter) return [{ title: '', fields: visibleFields.value }];

  const visible = new Set(visibleFields.value);
  const used = new Set<string>();
  const sections = offeringSections
    .map((section) => {
      const fields = section.fields.filter((field) => visible.has(field));
      fields.forEach((field) => used.add(field));
      return { ...section, fields };
    })
    .filter((section) => section.fields.length);

  const remaining = visibleFields.value.filter((field) => !used.has(field));
  return remaining.length ? [...sections, { title: 'Lainnya', fields: remaining }] : sections;
});

watch(
  () => props.fields,
  (fields) => {
    fields.forEach((field) => {
      if (!(field in form)) form[field] = '';
    });
  },
  { immediate: true },
);

watch(
  () => props.modelValue,
  (value) => {
    for (const [key, fieldValue] of Object.entries(value)) {
      if (form[key] !== fieldValue) form[key] = fieldValue;
      if (isDatePickerField(key) && typeof fieldValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fieldValue)) {
        dateInputValues[key] = fieldValue;
      }
    }
  },
  { deep: true },
);

watch(form, () => emit('update:modelValue', { ...form }), { deep: true });

function label(field: string) {
  return labels[field] ?? field.replaceAll('_', ' ');
}

function isLongField(field: string) {
  if (['pasal_8_point_b_text', 'perihal', 'menindaklanjuti', 'menimbang', 'mengingat', 'memutuskan', 'additional_notes'].includes(field)) {
    return true;
  }
  return [
    'address',
    'basis',
    'consideration',
    'content',
    'description',
    'items',
    'notes',
    'points',
    'purpose',
    'reason',
    'recommendation',
    'result',
    'sanction',
    'statement',
    'terms',
  ].some((keyword) => field.toLowerCase().includes(keyword));
}

function inputType(field: string) {
  if (field === 'letter_sequence') return 'text';
  if (isDatePickerField(field)) return 'date';
  if (field.toLowerCase().includes('percentage')) return 'number';
  if (isCurrencyField(field)) return 'text';
  return 'text';
}

function isCurrencyField(field: string) {
  return currencyFields.includes(field) || ['salary', 'allowance', 'rate'].some((keyword) => field.toLowerCase().includes(keyword));
}

function isDatePickerField(field: string) {
  return datePickerFields.includes(field);
}

function isDropdownField(field: string) {
  return field === 'employment_status' || field === 'pasal_8_point_b_enabled' || field === 'candidate_decision';
}

function dropdownOptions(field: string) {
  if (field === 'employment_status') {
    return ['Karyawan Kontrak', 'Karyawan Tetap', 'Magang', 'Freelance'];
  }
  if (field === 'pasal_8_point_b_enabled') {
    return ['Tidak Ada', 'Ada'];
  }
  if (field === 'candidate_decision') {
    return ['SETUJU', 'TIDAK SETUJU'];
  }
  return [];
}

function fieldValue(field: string) {
  return String(form[field] ?? '');
}

function dateFieldValue(field: string) {
  return dateInputValues[field] ?? '';
}

function updateField(field: string, event: Event) {
  const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  form[field] = field === 'letter_sequence' ? value.replace(/\D/g, '') : isCurrencyField(field) ? formatCurrency(value) : value;

  if (field === 'pasal_8_point_b_enabled' && value !== 'Ada') {
    form.pasal_8_point_b_text = '';
  }
}

function normalizeField(field: string) {
  if (field === 'letter_sequence') {
    const digits = String(form[field] ?? '').replace(/\D/g, '');
    form[field] = digits ? digits.padStart(3, '0') : '';
  }
}

function isReadonly(field: string) {
  return props.readonlyFields?.includes(field) ?? false;
}

function updateDateField(field: string, event: Event) {
  const rawValue = (event.target as HTMLInputElement).value;
  dateInputValues[field] = rawValue;

  if (!rawValue) {
    form[field] = '';
    if (field === 'letter_date' || field === 'letter_date_text') {
      form.letter_date = '';
      form.letter_date_text = '';
      form.letter_day = '';
      form.letter_day_name = '';
      form.letter_day_text = '';
      form.letter_month_text = '';
      form.letter_year_text = '';
    }
    return;
  }

  if (field === 'letter_date' || field === 'letter_date_text') {
    const date = toLocalDate(rawValue);
    form.letter_date = rawValue;
    form.letter_day = formatDayName(rawValue);
    form.letter_day_name = formatDayName(rawValue);
    form.letter_day_text = numberToWords(date.getDate());
    form.letter_month_text = monthNames[date.getMonth()];
    form.letter_date_text = formatDateDayMonthInWords(rawValue);
    form.letter_year_text = numberToWords(date.getFullYear());
    return;
  }

  form[field] = formatDate(rawValue);
}

function formatDayName(rawValue: string) {
  return dayNames[toLocalDate(rawValue).getDay()];
}

function formatDate(rawValue: string) {
  const date = toLocalDate(rawValue);
  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDateInWords(rawValue: string) {
  const date = toLocalDate(rawValue);
  return `${numberToWords(date.getDate())} bulan ${monthNames[date.getMonth()]} tahun ${numberToWords(date.getFullYear())}`;
}

function formatDateDayMonthInWords(rawValue: string) {
  const date = toLocalDate(rawValue);
  return `${numberToWords(date.getDate())} bulan ${monthNames[date.getMonth()]}`;
}

function formatCurrency(value: string) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return `Rp ${Number(digits).toLocaleString('id-ID')}`;
}

function toLocalDate(rawValue: string) {
  return new Date(`${rawValue}T00:00:00`);
}

function numberToWords(value: number): string {
  const units = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  if (value < 12) return units[value];
  if (value < 20) return `${units[value - 10]} Belas`;
  if (value < 100) return [units[Math.floor(value / 10)], 'Puluh', units[value % 10]].filter(Boolean).join(' ');
  if (value < 200) return ['Seratus', numberToWords(value - 100)].filter(Boolean).join(' ');
  if (value < 1000) return [units[Math.floor(value / 100)], 'Ratus', numberToWords(value % 100)].filter(Boolean).join(' ');
  if (value < 2000) return ['Seribu', numberToWords(value - 1000)].filter(Boolean).join(' ');
  return [numberToWords(Math.floor(value / 1000)), 'Ribu', numberToWords(value % 1000)].filter(Boolean).join(' ');
}
</script>

<template>
  <div class="space-y-5">
    <section v-for="section in groupedFields" :key="section.title || 'variables'" class="space-y-3">
      <h3 v-if="section.title" class="text-sm font-semibold uppercase tracking-wide text-ink-500">{{ section.title }}</h3>
      <div class="grid gap-4 sm:grid-cols-2">
        <label v-for="field in section.fields" :key="field" class="block" :class="isLongField(field) ? 'sm:col-span-2' : ''">
          <span class="text-sm font-medium capitalize text-ink-700">{{ label(field) }}</span>
          <textarea
            v-if="isLongField(field)"
            class="field mt-1 min-h-28"
            :placeholder="label(field)"
            :value="fieldValue(field)"
            :disabled="isReadonly(field) || (field === 'pasal_8_point_b_text' && form.pasal_8_point_b_enabled !== 'Ada')"
            @input="updateField(field, $event)"
          />
          <select
            v-else-if="isDropdownField(field)"
            class="field mt-1"
            :disabled="isReadonly(field)"
            :value="fieldValue(field)"
            @change="updateField(field, $event)"
          >
            <option value="">Pilih {{ label(field) }}</option>
            <option v-for="option in dropdownOptions(field)" :key="option" :value="option">{{ option }}</option>
          </select>
          <input
            v-else-if="isDatePickerField(field)"
            class="field mt-1"
            :placeholder="label(field)"
            type="date"
            :disabled="isReadonly(field)"
            :value="dateFieldValue(field)"
            @input="updateDateField(field, $event)"
          />
          <input
            v-else
            class="field mt-1"
            :placeholder="label(field)"
            :type="inputType(field)"
            :step="isCurrencyField(field) ? '1000' : field.toLowerCase().includes('percentage') ? '1' : undefined"
            :value="fieldValue(field)"
            :readonly="isReadonly(field)"
            @input="updateField(field, $event)"
            @blur="normalizeField(field)"
          />
          <span v-if="props.helperTexts?.[field]" class="mt-1 block text-xs text-ink-500">
            {{ props.helperTexts[field] }}
          </span>
        </label>
      </div>
    </section>
  </div>
</template>
