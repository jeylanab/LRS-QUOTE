// src/steps/Step5Quote.jsx
import React, { useState } from 'react';
import { Send, XCircle, User, Phone, Mail, ChevronDown, Check } from 'lucide-react';
import AddressLookup from '../components/AddressLookup';
import { sendReminderEmail } from '../utils/sendReminderEmail';
import {
  calculateWindowTotal,
  getAdditionalServicePrice,
  getServiceTierKey,
  pricingConfig,
} from '../data/pricingConfig';
import { sendBookingEmail } from '../utils/sendEmail';

const inputBase = 'w-full bg-white border-2 border-sky-mid rounded-2xl px-4 py-3.5 text-navy font-semibold text-sm outline-none transition-all duration-200 placeholder:text-navy/25 focus:border-navy focus:shadow-active';
const inputErr  = 'w-full bg-white border-2 border-error rounded-2xl px-4 py-3.5 text-navy font-semibold text-sm outline-none placeholder:text-navy/25';
const errMsg    = 'text-error text-[10px] font-black uppercase tracking-wide mt-1 animate-shake';

const HEAR_OPTIONS = [
  'Google', 'Facebook', 'Leaflet', 'Recommendation',
  'Door Knocked', 'I saw your van', 'Word of Mouth', 'Other',
];

const LineItem = ({ label, price }) => (
  <div className="flex justify-between items-center py-2.5 border-b border-sky-mid/40 last:border-0">
    <span className="text-sm font-medium text-navy/60">{label}</span>
    <span className="text-sm font-bold text-navy">£{price}</span>
  </div>
);

const Step5Quote = ({ formData, selectedExtras, onSuccess, onNotInterested }) => {
  const [sending, setSending]           = useState(false);
  const [address, setAddress]           = useState({ line1: '', line2: '', postcode: '' });
  const [shakeKey, setShakeKey]         = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);

  // Contact details — collected here so customers see their price first
  const [contact, setContact]           = useState({ name: '', phone: '+44 ', email: '', hearAboutUs: '' });
  const [consent, setConsent]           = useState(false);
  const [tandc, setTandC]               = useState(false);
  const [errors, setErrors]             = useState({});
  const [reminderSent, setReminderSent] = useState(false);

  const setField = (key, val) => {
    setContact(c => ({ ...c, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const windowTotal = calculateWindowTotal(formData);
  const tierKey     = getServiceTierKey(formData.propertyType, formData.bedrooms);
  const hasExtra    = formData.hasConservatory || formData.hasExtension;

  const extrasLines = selectedExtras.map(key => ({
    key,
    label: pricingConfig.additionalServices[key]?.label || key,
    price: getAdditionalServicePrice(key, tierKey, hasExtra),
  }));
  const extrasTotal = extrasLines.reduce((sum, s) => sum + s.price, 0);

  const handleEmailBlur = (e) => {
    const val = e.target.value.trim();
    if (val && val.includes('@') && !reminderSent) {
      sendReminderEmail({ name: contact.name, email: val });
      setReminderSent(true);
    }
  };

  const handleBook = async () => {
    const e = {};
    if (!contact.name.trim())                                   e.name        = 'Full name is required';
    const digits = contact.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 12)              e.phone       = 'Phone number must be 10–12 digits';
    if (!contact.email.trim() || !contact.email.includes('@'))  e.email       = 'Valid email is required';
    if (!contact.hearAboutUs)                                   e.hearAboutUs = 'Please let us know how you heard about us';
    if (!address.line1.trim())                                  e.address     = 'Please enter your street address';
    if (!consent)                                               e.consent     = 'Please give consent to continue';
    if (!tandc)                                                 e.tandc       = 'Please accept the terms and conditions';
    if (Object.keys(e).length > 0) { setErrors(e); setShakeKey(k => k + 1); return; }

    if (!reminderSent) {
      await sendReminderEmail({ name: contact.name, email: contact.email });
      setReminderSent(true);
    }

    setSending(true);
    await sendBookingEmail({
      contact: { ...contact, category: 'residential' },
      propertyType: formData.propertyType,
      bedrooms: formData.bedrooms,
      hasConservatory: formData.hasConservatory,
      hasExtension: formData.hasExtension,
      hasLantern: formData.hasLantern,
      hasVelux: formData.hasVelux,
      veluxCount: formData.veluxCount,
      selectedExtras,
      extrasLines,
      windowTotal,
      extrasTotal,
      address,
    });
    setSending(false);
    onSuccess(contact.name);
  };

  const handleNotInterested = async () => {
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'booking',
          name: contact.name || 'Unknown',
          phone: contact.phone || '—',
          email: contact.email || '—',
          category: 'residential',
          htmlContent: `
            <h2 style="color:#dc2626;font-size:15px;margin:0 0 12px;font-weight:900;">Customer Left — No Longer Interested</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Name</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;">${contact.name || '—'}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Phone</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;">${contact.phone || '—'}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Email</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;">${contact.email || '—'}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">How they heard</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;">${contact.hearAboutUs || '—'}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Property</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;text-transform:capitalize;">${formData.propertyType} — ${formData.bedrooms} bed</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Quote reached</td><td style="padding:6px 0;color:#002664;font-weight:bold;font-size:13px;">£${windowTotal} per visit</td></tr>
            </table>
            <div style="margin-top:16px;padding:12px;background:#fef2f2;border-radius:8px;border-left:4px solid #dc2626;">
              <p style="margin:0;color:#991b1b;font-size:12px;font-weight:700;">
                This customer clicked "No Longer Interested" at the quote stage. You may want to follow up with them.
              </p>
            </div>
          `,
        }),
      });
    } catch (err) { console.error(err); }
    onNotInterested();
  };

  const CheckBox = ({ checked, onToggle, errorKey, children }) => (
    <div>
      <button type="button" onClick={() => { onToggle(); setErrors(e => ({ ...e, [errorKey]: '' })); }}
        className={`w-full flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer
          ${checked ? 'border-navy/30 bg-sky-light' : errors[errorKey] ? 'border-error bg-red-50' : 'border-sky-mid bg-white hover:border-navy/30'}`}>
        <div className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-all
          ${checked ? 'bg-navy border-navy' : 'bg-white border-sky-mid'}`}>
          {checked && <Check size={11} strokeWidth={3} className="text-white" />}
        </div>
        <span className="text-[11px] font-medium text-navy/60 leading-relaxed">{children}</span>
      </button>
      {errors[errorKey] && <p key={`${errorKey}-${shakeKey}`} className={errMsg}>{errors[errorKey]}</p>}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <h2 className="animate-drop-in delay-0 text-2xl md:text-3xl font-black uppercase leading-tight text-navy mb-1">Your Quote</h2>
      <div className="animate-drop-in delay-1 w-10 h-[3px] bg-sky rounded-full mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">

        {/* ── Quote Breakdown ───────────────────────────────────────────────── */}
        <div className="animate-drop-in delay-2 bg-white rounded-3xl border-2 border-sky-mid shadow-card p-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-navy/40 mb-4">Breakdown</p>
          <LineItem
            label={`Window Cleaning — ${formData.propertyType} (${formData.bedrooms} bed)`}
            price={pricingConfig.windowCleaning[formData.propertyType]?.[formData.bedrooms] || 0}
          />
          {formData.hasConservatory && <LineItem label="Conservatory"                                  price={pricingConfig.windowAddons.conservatory} />}
          {formData.hasExtension    && <LineItem label="Extension / 3-Storey"                         price={pricingConfig.windowAddons.extension}    />}
          {formData.hasLantern      && <LineItem label="Roof Lantern"                                  price={pricingConfig.windowAddons.lantern}      />}
          {formData.hasVelux        && <LineItem label={`Velux Windows (x${formData.veluxCount || 1})`} price={(parseInt(formData.veluxCount) || 1) * pricingConfig.windowAddons.velux} />}

          {extrasLines.length > 0 && (
            <>
              <p className="text-[10px] font-black uppercase tracking-widest text-navy/30 mt-4 mb-1">Additional Services</p>
              {extrasLines.map(s => <LineItem key={s.key} label={s.label} price={s.price} />)}
            </>
          )}

          <div className="mt-5 pt-4 border-t-2 border-navy/10">
            <div className="bg-navy rounded-2xl p-4 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Per visit (6-weekly)</p>
                <p className="text-3xl font-black text-white mt-0.5">£{windowTotal}</p>
              </div>
              {extrasTotal > 0 && (
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Extras (one-off)</p>
                  <p className="text-2xl font-black text-sky mt-0.5">£{extrasTotal}</p>
                </div>
              )}
            </div>
            <p className="text-[9px] text-navy/35 font-medium mt-3 leading-relaxed">
              * This price is an estimate based on the information provided. The final price may vary depending on the accuracy of the details given, the actual size of the property, or any additional features identified on the day of the first clean.
            </p>
          </div>
        </div>

        {/* ── Contact + Address + Book ──────────────────────────────────────── */}
        <div className="animate-drop-in delay-3 flex flex-col gap-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-navy/40">Ready to book? Enter your details</p>

          {/* Name */}
          <div>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30 pointer-events-none" />
              <input type="text" placeholder="Full Name*"
                className={`${errors.name ? inputErr : inputBase} pl-10`}
                value={contact.name} onChange={e => setField('name', e.target.value)} />
            </div>
            {errors.name && <p key={`n-${shakeKey}`} className={errMsg}>{errors.name}</p>}
          </div>

          {/* Phone */}
          <div>
            <div className="relative">
              <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30 pointer-events-none" />
              <input type="tel" placeholder="Phone Number*"
                className={`${errors.phone ? inputErr : inputBase} pl-10`}
                value={contact.phone} onChange={e => setField('phone', e.target.value)} />
            </div>
            {errors.phone && <p key={`p-${shakeKey}`} className={errMsg}>{errors.phone}</p>}
          </div>

          {/* Email */}
          <div>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30 pointer-events-none" />
              <input type="email" placeholder="Email Address*"
                className={`${errors.email ? inputErr : inputBase} pl-10`}
                value={contact.email}
                onChange={e => setField('email', e.target.value)}
                onBlur={handleEmailBlur}
              />
            </div>
            {errors.email && <p key={`e-${shakeKey}`} className={errMsg}>{errors.email}</p>}
          </div>

          {/* How did you hear */}
          <div>
            <div className="relative">
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/30 pointer-events-none" />
              <select
                className={`${errors.hearAboutUs ? inputErr : inputBase} appearance-none pr-10 cursor-pointer ${contact.hearAboutUs ? 'text-navy' : 'text-navy/25'}`}
                value={contact.hearAboutUs}
                onChange={e => setField('hearAboutUs', e.target.value)}
              >
                <option value="" disabled>How did you hear about us?*</option>
                {HEAR_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            {errors.hearAboutUs && <p key={`h-${shakeKey}`} className={errMsg}>{errors.hearAboutUs}</p>}
          </div>

          {/* Address */}
          <AddressLookup
            onAddressSelect={(addr) => { setAddress(addr); setErrors(e => ({ ...e, address: '' })); }}
            error={errors.address}
            shakeKey={shakeKey}
          />

          {/* Consent */}
          <CheckBox checked={consent} onToggle={() => setConsent(c => !c)} errorKey="consent">
            I'm happy to receive my quote and information from LRS Exterior Cleaning by phone, WhatsApp, SMS or email.
          </CheckBox>

          {/* T&C */}
          <CheckBox checked={tandc} onToggle={() => setTandC(t => !t)} errorKey="tandc">
            I have read, understood and accept all the{' '}
            <a href="https://lrsexteriorcleaning.com/window-cleaning-terms-and-conditions"
              target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
              className="text-navy font-black underline underline-offset-2 hover:text-sky transition-colors">
              Terms and Conditions
            </a>.
          </CheckBox>

          {/* Book Now */}
          <button disabled={sending} onClick={handleBook}
            className="w-full bg-navy text-white py-4 rounded-2xl font-black text-base uppercase tracking-wide flex items-center justify-center gap-2 hover:bg-navy-light transition-all shadow-btn active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed">
            {sending
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending…</span>
              : <><Send size={16} strokeWidth={2.5} />Book Now</>}
          </button>

          <p className="text-[10px] text-navy/30 font-medium text-center">
            We'll be in touch to confirm your first clean date.
          </p>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-sky-mid" />
            <span className="text-[10px] text-navy/30 font-bold uppercase">or</span>
            <div className="flex-1 h-px bg-sky-mid" />
          </div>

          {/* No Longer Interested */}
          <button onClick={() => setShowExitModal(true)}
            className="w-full bg-white border-2 border-sky-mid text-navy/40 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide flex items-center justify-center gap-2 hover:border-error hover:text-error transition-all active:scale-[0.98]">
            <XCircle size={15} strokeWidth={2} />
            No Longer Interested
          </button>
        </div>
      </div>

      {/* Exit Modal */}
      {showExitModal && (
        <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-active animate-drop-in delay-0">
            <h3 className="text-lg font-black uppercase text-navy mb-2">Are you sure?</h3>
            <p className="text-sm text-navy/50 font-medium mb-6 leading-relaxed">
              We're sorry to see you go! If you change your mind, feel free to come back anytime.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => setShowExitModal(false)}
                className="w-full bg-navy text-white py-3 rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-navy-light transition-all">
                Actually, I'll Stay!
              </button>
              <button onClick={handleNotInterested}
                className="w-full bg-white border-2 border-sky-mid text-navy/40 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide hover:border-error hover:text-error transition-all">
                No Thanks, I'm Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step5Quote;
