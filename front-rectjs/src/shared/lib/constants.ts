import { Country } from './types'

export const COUNTRIES: Country[] = [
  {
    code: 'US',
    name: 'United States',
    phoneCode: '+1',
    documentTypes: ['passport', 'drivers_license', 'national_id']
  },
  {
    code: 'MX',
    name: 'Mexico',
    phoneCode: '+52',
    documentTypes: ['passport', 'curp', 'national_id']
  },
  {
    code: 'CO',
    name: 'Colombia',
    phoneCode: '+57',
    documentTypes: ['passport', 'cedula', 'national_id']
  },
  {
    code: 'AR',
    name: 'Argentina',
    phoneCode: '+54',
    documentTypes: ['passport', 'dni', 'national_id']
  },
  {
    code: 'CL',
    name: 'Chile',
    phoneCode: '+56',
    documentTypes: ['passport', 'rut', 'national_id']
  },
  {
    code: 'PE',
    name: 'Peru',
    phoneCode: '+51',
    documentTypes: ['passport', 'dni', 'national_id']
  },
  {
    code: 'ES',
    name: 'Spain',
    phoneCode: '+34',
    documentTypes: ['passport', 'dni', 'national_id', 'residence_permit']
  },
  {
    code: 'BR',
    name: 'Brazil',
    phoneCode: '+55',
    documentTypes: ['passport', 'national_id']
  },
  {
    code: 'VE',
    name: 'Venezuela',
    phoneCode: '+58',
    documentTypes: ['passport', 'cedula', 'national_id']
  },
  {
    code: 'EC',
    name: 'Ecuador',
    phoneCode: '+593',
    documentTypes: ['passport', 'cedula', 'national_id']
  }
]

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  passport: 'Passport',
  national_id: 'National ID',
  drivers_license: "Driver's License",
  residence_permit: 'Residence Permit',
  dni: 'DNI',
  cedula: 'Cédula',
  rut: 'RUT',
  curp: 'CURP'
}

export const PASSWORD_EXPIRY_DAYS = 90
export const SESSION_DURATION_HOURS = 24
