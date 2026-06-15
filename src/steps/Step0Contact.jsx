// src/steps/Step0Contact.jsx
import React from 'react';
import { Building2, Home } from 'lucide-react';
import lrsLogo from '../assets/lrslogo.png';

const CategoryCard = ({ id, label, Icon, description, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(id)}
    className="flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-sky-mid bg-white text-navy hover:border-navy hover:shadow-active transition-all duration-200 cursor-pointer active:scale-[0.97]"
  >
    <Icon size={32} strokeWidth={1.8} />
    <span className="font-black text-sm uppercase tracking-wide">{label}</span>
    <span className="text-[10px] font-medium text-center text-navy/40">{description}</span>
  </button>
);

const Step0Contact = ({ onNext }) => (
  <div className="flex flex-col h-full max-w-sm w-full">
    <div className="animate-drop-in delay-0 mb-6">
      <img src={lrsLogo} alt="LRS Exterior Cleaning" className="h-14 w-auto" />
    </div>

    <h2 className="animate-drop-in delay-1 text-2xl md:text-3xl font-black uppercase leading-tight text-navy mb-1">
      Get an instant quote
    </h2>
    <p className="animate-drop-in delay-2 text-sm font-medium text-navy/50 mb-8">
      See your price in under a minute — no details needed upfront.
    </p>

    <div className="animate-drop-in delay-3">
      <p className="text-[11px] font-black uppercase tracking-widest text-navy/40 mb-3">What type of property?</p>
      <div className="flex gap-3">
        <CategoryCard id="residential" label="Residential" Icon={Home}      description="Houses, flats & bungalows" onSelect={onNext} />
        <CategoryCard id="commercial"  label="Commercial"  Icon={Building2} description="Offices, retail & more"    onSelect={onNext} />
      </div>
    </div>

    <p className="animate-drop-in delay-4 text-[10px] text-navy/30 font-medium text-center mt-8">
      Your details are only asked when you're ready to book.
    </p>
  </div>
);

export default Step0Contact;
