export type DocumentLanguage = "en" | "sw";
export const documentCopy = {
  en: {
    invoice:"Invoice",quotation:"Quotation", andAgreement:"& agreement", projectInvoice:"PROJECT INVOICE",projectQuotation:"PROJECT QUOTATION",
    headline:"A clear plan.\nA shared direction.", preparedFor:"PREPARED FOR",details:"DOCUMENT DETAILS",number:"Document number", date:"Date",due:"Due",client:"Your client",project:"PROJECT",projectPlaceholder:"Your project",
    thankYou:"Thank you for considering",introduction:"Please review the scope, pricing and terms below.", description:"DESCRIPTION / QTY × UNIT PRICE",amount:"AMOUNT",service:"Service",subtotal:"Subtotal",discount:"Discount",tax:"Tax",offer:"Offer",was:"Was",until:"Until",total:"Total",taxNote:"Tax calculated after discount",paid:"Payments recorded",balance:"Balance due",none:"None recorded.",paymentDisclaimer:"Records are not payment verification.",termsLabel:"THE DETAILS",terms:"Terms & conditions",agreementLabel:"AGREEMENT",agreement:"Scope & agreement",footer:"Let’s make it happen.",location:"DAR ES SALAAM, TANZANIA",policies:"Website terms and privacy notice",signatures:"SIGNATURES",signatureName:"Name and title",signatureDate:"Date",signatureLine:"Signature",notSigned:"Not signed.",signed:"Signed",version:"Version",created:"Created",
  },
  sw: {
    invoice:"Ankara",quotation:"Nukuu",andAgreement:"na makubaliano",projectInvoice:"ANKARA YA MRADI",projectQuotation:"NUKUU YA MRADI",
    headline:"Mpango ulio wazi.\nMwelekeo wa pamoja.",preparedFor:"IMEANDALIWA KWA",details:"TAARIFA ZA HATI",number:"Namba ya hati",date:"Tarehe",due:"Mwisho wa malipo",client:"Mteja",project:"MRADI",projectPlaceholder:"Mradi wako",
    thankYou:"Asante kwa kuzingatia",introduction:"Tafadhali kagua kazi, bei na masharti hapa chini.",description:"MAELEZO / IDADI × BEI KWA KILA KIMOJA",amount:"KIASI",service:"Huduma",subtotal:"Jumla ndogo",discount:"Punguzo",tax:"Kodi",offer:"Ofa",was:"Bei ya awali",until:"Hadi",total:"Jumla",taxNote:"Kodi inakokotolewa baada ya punguzo",paid:"Malipo yaliyorekodiwa",balance:"Salio la kulipa",none:"Hakuna malipo yaliyorekodiwa.",paymentDisclaimer:"Rekodi si uthibitisho wa malipo.",termsLabel:"MAELEZO",terms:"Vigezo na masharti",agreementLabel:"MAKUBALIANO",agreement:"Kazi na makubaliano",footer:"Tujenge pamoja.",location:"DAR ES SALAAM, TANZANIA",policies:"Masharti ya tovuti na taarifa ya faragha",signatures:"SAHIHI",signatureName:"Jina na cheo",signatureDate:"Tarehe",signatureLine:"Sahihi",notSigned:"Haijasainiwa.",signed:"Imesainiwa",version:"Toleo",created:"Imeundwa",
  },
} as const;
export const invoiceTerms = {
  en:"Payment terms and due date are to be agreed with the client.",
  sw:"Masharti na tarehe ya malipo yatakubaliwa na mteja.",
} as const;
export const quotationTerms = {
  en:"A 50% deposit is due before work begins, with the balance due before launch.\nThe scope, deliverables and timeline will be agreed in writing before work starts.\nThis quotation is valid for 14 days. Work outside the agreed scope will be quoted separately.\nTimely content and feedback help us keep the project on schedule.",
  sw:"Malipo ya awali ya 50% yanahitajika kabla kazi haijaanza, na salio kabla ya uzinduzi.\nKazi, vitu vitakavyowasilishwa na ratiba vitakubaliwa kwa maandishi kabla ya kuanza.\nNukuu hii ni halali kwa siku 14. Kazi nje ya wigo uliokubaliwa itanukuliwa kando.\nMaudhui na maoni ya kwa wakati husaidia kutimiza ratiba.",
} as const;
export const agreementTemplate = {
  en:`PROJECT SCOPE\nDescribe the deliverables, exclusions and revisions agreed with the client.\n\nPAYMENT AND SCHEDULE\nSpecify the agreed payment milestones, due dates and delivery schedule. Confirm applicable taxes and third-party costs before issuing the final document. Changes to scope require written agreement.\n\nRESPONSIBILITIES AND HANDOVER\nThe client supplies authorised content and timely feedback. Handover of agreed code and intellectual property follows final payment, subject to third-party licences and the written agreement. Record who manages domain, hosting, access and backups.\n\nPRIVACY\nUse only the information needed for the project. Each party handles shared information with appropriate care. Project-specific data arrangements should be agreed separately where needed. See the website privacy notice.\n\nReview and complete these terms for this project before sending or signing.`,
  sw:`WIGO WA KAZI\nEleza kazi zitakazowasilishwa, zisizojumuishwa na marekebisho yaliyokubaliwa na mteja.\n\nMALIPO NA RATIBA\nAndika awamu na tarehe za malipo na ratiba ya kazi iliyokubaliwa. Thibitisha kodi na gharama za huduma za wahusika wengine kabla ya kutoa hati ya mwisho. Mabadiliko ya wigo yahitaji makubaliano ya maandishi.\n\nWAJIBU NA MAKABIDHIANO\nMteja atatoa maudhui yaliyoidhinishwa na maoni kwa wakati. Makabidhiano ya code na haki za kazi zilizokubaliwa yatafuata malipo ya mwisho, kwa kuzingatia leseni za wahusika wengine na makubaliano ya maandishi. Andika anayesimamia domain, hosting, ruhusa za kuingia na nakala rudufu.\n\nFARAGHA\nTumia taarifa zinazohitajika kwa mradi pekee. Kila upande utashughulikia taarifa zilizoshirikiwa kwa uangalifu unaofaa. Makubaliano maalum ya data yafanywe tofauti inapohitajika. Tazama taarifa ya faragha ya tovuti.\n\nKagua na kamilisha masharti haya kwa mradi huu kabla ya kutuma au kusaini.`,
} as const;

/** Only known stock text is translated; never replace a user's custom agreement. */
export function switchDocumentLanguage<T extends {kind: "quotation" | "invoice"; terms: string; agreement?: string; items: {description: string}[]}>(document: T, language: DocumentLanguage): T & {language: DocumentLanguage} {
  const stockQuote = Object.values(quotationTerms).some(value => value === document.terms);
  const stockInvoice = Object.values(invoiceTerms).some(value => value === document.terms);
  const terms = stockQuote ? quotationTerms[language] : stockInvoice ? invoiceTerms[language] : document.terms;
  const stockAgreement = Object.values(agreementTemplate).some(value => value === document.agreement);
  const items = document.items.map(item => item.description === "Design and development services" || item.description === "Huduma za usanifu na utengenezaji"
    ? {...item, description: language === "sw" ? "Huduma za usanifu na utengenezaji" : "Design and development services"} : item);
  return {...document,language,terms,agreement:stockAgreement ? agreementTemplate[language] : document.agreement,items};
}
