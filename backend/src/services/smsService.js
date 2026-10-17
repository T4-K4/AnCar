export const sendSMS = async (phoneNumber, message) => {
  console.log(`\n================== [AnCar SMS SERVISI] ==================`);
  console.log(`ALICI NO : ${phoneNumber}`);
  console.log(`MESAJ    : ${message}`);
  console.log(`TARIH    : ${new Date().toLocaleString('tr-TR')}`);
  console.log(`========================================================\n`);

  // Canlı SMS sağlayıcısı (Netgsm/Twilio) bağlanmak istenirse buraya entegre edilir.
  return true;
};