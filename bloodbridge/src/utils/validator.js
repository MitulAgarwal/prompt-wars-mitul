/**
 * Gemini output validation
 */
export const validateResponse = (data) => {
  const validBloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-','UNCONFIRMED'];
  let dataObj = data;
  try {
    if (typeof data === 'string') {
      dataObj = JSON.parse(data);
    }
  } catch (e) {
    throw new Error('Invalid JSON structure');
  }

  if (!dataObj) dataObj = {};

  if (!validBloodTypes.includes(dataObj.bloodType)) {
    dataObj.bloodType = 'UNCONFIRMED';
  }

  return {
    bloodType: dataObj.bloodType,
    urgencyLevel: ['CRITICAL','URGENT','STANDARD'].includes(dataObj.urgencyLevel) ? dataObj.urgencyLevel : 'STANDARD',
    confidenceScore: Math.min(1, Math.max(0, dataObj.confidenceScore || 0)),
    hospital: dataObj.hospital || { name: null, city: null, address: null },
    department: dataObj.department || null,
    patientId: dataObj.patientId || null,
    unitsNeeded: dataObj.unitsNeeded || null,
    timeWindowHours: dataObj.timeWindowHours || null,
    contactPerson: dataObj.contactPerson || null,
    contactPhone: dataObj.contactPhone || null,
    detectedLanguage: dataObj.detectedLanguage || 'en',
    additionalNotes: dataObj.additionalNotes || null
  };
};
