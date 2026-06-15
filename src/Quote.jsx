// src/Quote.jsx
import React, { useState } from 'react';
import ProgressBar        from './components/ProgressBar';
import NavArrows          from './components/NavArrows';
import Step0Contact       from './steps/Step0Contact';
import StepCommercial     from './steps/StepCommercial';
import Step1PropertyType  from './steps/Step1PropertyType';
import Step2Bedrooms      from './steps/Step2Bedrooms';
import Step3WindowAddons  from './steps/Step3WindowAddons';
import Step3bGateAccess   from './steps/Step3bGateAccess';
import Step4Extras        from './steps/Step4Extras';
import Step5Quote         from './steps/Step5Quote';
import Step6Success       from './steps/Step6Success';
import lrsLogo            from './assets/lrslogo.png';

// 4 stages: Property → Windows → Extras → Quote & Book
const STEP_TO_STAGE = {
  0:    null, // category picker — no progress bar shown
  1:    1,    // Property type
  2:    1,    // Bedrooms
  3:    2,    // Window add-ons
  '3b': 2,    // Gate access
  4:    3,    // Extras
  5:    4,    // Quote & Book
  6:    4,    // Success
};

const Quote = () => {
  const [step, setStep]                 = useState(0);
  const [isCommercial, setIsCommercial] = useState(false);
  const [notInterested, setNotInterested] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [formData, setFormData]         = useState({
    propertyType:    '',
    bedrooms:        '',
    hasConservatory: null,
    hasExtension:    null,
    hasLantern:      null,
    hasVelux:        null,
    veluxCount:      '',
    hasGateAccess:   null,
  });
  const [selectedExtras, setSelectedExtras] = useState([]);

  const next = () => setStep(s => {
    if (s === 3) return '3b';
    if (s === '3b') return 4;
    return typeof s === 'number' ? s + 1 : 5;
  });
  const prev = () => setStep(s => {
    if (s === '3b') return 3;
    if (s === 4) return '3b';
    return typeof s === 'number' ? Math.max(0, s - 1) : 3;
  });

  const updateForm  = (key, val) => setFormData(f => ({ ...f, [key]: val }));
  const toggleExtra = key => setSelectedExtras(prev =>
    prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
  );

  const currentStage = STEP_TO_STAGE[step];
  const showNav      = (step === 1 || step === 2 || step === 4) && !isCommercial;

  const resetAll = () => {
    setNotInterested(false);
    setIsCommercial(false);
    setCustomerName('');
    setStep(0);
    setFormData({ propertyType: '', bedrooms: '', hasConservatory: null, hasExtension: null, hasLantern: null, hasVelux: null, veluxCount: '', hasGateAccess: null });
    setSelectedExtras([]);
  };

  // ── Not Interested Screen ─────────────────────────────────────────────────
  if (notInterested) return (
    <div className="w-full min-h-screen bg-sky-light flex items-center justify-center px-4">
      <div className="flex flex-col items-start gap-5 max-w-md w-full py-8">
        <img src={lrsLogo} alt="LRS" className="h-12 w-auto animate-drop-in delay-0" />
        <div className="animate-drop-in delay-1 w-16 h-16 bg-sky-mid rounded-full flex items-center justify-center shadow-card text-3xl">
          👋
        </div>
        <h2 className="animate-drop-in delay-2 text-2xl md:text-3xl font-black uppercase text-navy">No Problem!</h2>
        <p className="animate-drop-in delay-3 text-sm font-medium text-navy/50 leading-relaxed">
          Thanks for taking the time to get a quote. If you change your mind, we're always here — just come back anytime.
        </p>
        <button
          onClick={resetAll}
          className="animate-drop-in delay-4 bg-navy text-white py-3 px-8 rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-navy-light transition-all shadow-btn"
        >
          Start Again
        </button>
        <p className="animate-drop-in delay-5 text-[10px] text-navy/25 uppercase tracking-widest">LRS Exterior Cleaning</p>
      </div>
    </div>
  );

  // ── Commercial Flow ───────────────────────────────────────────────────────
  if (isCommercial) return (
    <div className="w-full min-h-screen bg-sky-light flex flex-col font-sans text-navy overflow-x-hidden">
      <div className="flex-1 flex items-center justify-center pt-10 pb-20 px-4">
        <div className="w-full max-w-3xl">
          <StepCommercial onSuccess={() => setStep(6)} />
        </div>
      </div>
    </div>
  );

  // ── Residential Flow ──────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-sky-light flex flex-col font-sans text-navy overflow-x-hidden">

      {currentStage !== null && step !== 6 && (
        <ProgressBar currentStage={currentStage} totalStages={4} />
      )}

      <div className="flex-1 flex items-center justify-center pt-24 pb-20 px-4">
        <div className="w-full max-w-3xl">

          {step === 0 && (
            <Step0Contact onNext={(category) => {
              if (category === 'commercial') {
                setIsCommercial(true);
              } else {
                next();
              }
            }} />
          )}

          {step === 1 && (
            <Step1PropertyType onSelect={type => { updateForm('propertyType', type); next(); }} />
          )}

          {step === 2 && (
            <Step2Bedrooms
              propertyType={formData.propertyType}
              onSelect={beds => { updateForm('bedrooms', beds); next(); }}
            />
          )}

          {step === 3 && (
            <Step3WindowAddons
              formData={formData}
              onChange={updateForm}
              onNext={next}
              onBack={prev}
            />
          )}

          {step === '3b' && (
            <Step3bGateAccess
              onSelect={(hasAccess) => { updateForm('hasGateAccess', hasAccess); next(); }}
            />
          )}

          {step === 4 && (
            <Step4Extras
              formData={formData}
              selectedExtras={selectedExtras}
              onToggle={toggleExtra}
              onNext={next}
              onBack={prev}
            />
          )}

          {step === 5 && (
            <Step5Quote
              formData={formData}
              selectedExtras={selectedExtras}
              onSuccess={(name) => { setCustomerName(name); setStep(6); }}
              onNotInterested={() => setNotInterested(true)}
            />
          )}

          {step === 6 && (
            <Step6Success contactName={customerName} />
          )}

        </div>
      </div>

      {showNav && <NavArrows onBack={prev} onNext={next} hideNext />}
    </div>
  );
};

export default Quote;
