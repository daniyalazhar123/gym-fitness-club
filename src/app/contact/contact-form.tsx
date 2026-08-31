'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { config } from '@/config/demo-data';

export default function ContactForm() {
  const { contact } = config;
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setFormData({});
    setIsSent(true);
  };

  return (
    <form className="w-full space-y-6" onSubmit={handleSubmit}>
      {contact.form.fields.map((field) => (
        <div key={field.name} className="space-y-1.5 w-full">
          <label htmlFor={field.name} className="field-label">
            {field.label} {field.required && <span className="text-primary ml-1" aria-hidden="true">*</span>}
          </label>
          {field.type === 'textarea' ? (
            <textarea
              id={field.name}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              className="field-input"
            />
          ) : field.type === 'select' ? (
            <div className="w-full">
              <select
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                required={field.required}
                className="field-input"
              >
                <option value="" disabled>
                  Select an option
                </option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <input
              type={field.type}
              id={field.name}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              className="field-input"
            />
          )}
        </div>
      ))}
      <div className="w-full pt-4">
        <Button type="submit" size="lg" className="w-full sm:max-w-[280px] mx-auto" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </>
          ) : (
            contact.form.submitLabel
          )}
        </Button>
      </div>
      {isSent && (
        <p className="text-center text-sm text-accent font-medium" role="status" aria-live="polite">
          Thank you! Your message has been sent. We&apos;ll respond within 24 hours.
        </p>
      )}
      <p className="text-center text-xs text-muted-foreground text-wrap w-full">
        By submitting, you agree to our Privacy Policy. We'll respond within 24 hours.
      </p>
    </form>
  );
}