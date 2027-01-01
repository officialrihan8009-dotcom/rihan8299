import { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

interface ImeiCheckerProps {
  onRequestReport: (imei: string) => void;
}

function luhnCheck(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function ImeiChecker({ onRequestReport }: ImeiCheckerProps) {
  const [rawInput, setRawInput] = useState('');
  const [checkedImei, setCheckedImei] = useState<string | null>(null);

  const digitsOnly = rawInput.replace(/\D/g, '').slice(0, 15);
  const isLengthValid = digitsOnly.length === 15;
  const isValidFormat = checkedImei ? luhnCheck(checkedImei) : false;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (digitsOnly.length === 15) {
      setCheckedImei(digitsOnly);
    }
  };

  return (
    <section
      id="imei-check"
      className="scroll-mt-20 border-t border-[#1F2937] bg-[#0D1118] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#60A5FA]">
              Quick Technician Utility
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] [text-wrap:balance] md:text-4xl">
              IMEI Format Checker
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#94A3B8] md:text-base">
              Paste any 15-digit IMEI to verify its Luhn check digit and inspect
              its TAC and serial segments right away—dial <span className="font-mono-data text-[#F8FAFC]">*#06#</span> on any phone to view it.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
              Runs locally in your browser for format verification only. For full
              model or warranty reports, request a lookup directly below.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#1F2937] bg-[#11161F] p-6 md:p-8">
              <form onSubmit={handleCheck} className="space-y-4">
                <div>
                  <label
                    htmlFor="imei-input"
                    className="block text-xs font-medium text-[#94A3B8]"
                  >
                    15-Digit IMEI Number
                  </label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                    <input
                      id="imei-input"
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 15 digits (e.g. 356938035643809)"
                      value={rawInput}
                      onChange={(e) => {
                        setRawInput(e.target.value.replace(/\D/g, '').slice(0, 15));
                        setCheckedImei(null);
                      }}
                      className="flex-1 rounded-lg border border-[#334155] bg-[#0A0D12] px-4 py-3 font-mono-data text-sm tracking-wide text-[#F8FAFC] placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!isLengthValid}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                    >
                      Verify Format
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-[#64748B] font-mono-data">
                    {digitsOnly.length} / 15 digits entered
                  </p>
                </div>
              </form>

              {checkedImei && (
                <div className="mt-6 border-t border-[#1F2937] pt-6">
                  <div className="flex items-start gap-3">
                    {isValidFormat ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#F8FAFC]">
                        {isValidFormat
                          ? 'Valid 15-Digit IMEI Checksum'
                          : 'Invalid Check Digit — Double Check the Number'}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {isValidFormat
                          ? 'This number passes the standard GSM Luhn check.'
                          : 'One or more digits may have been mistyped.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#1F2937] pt-4 text-sm">
                    <div>
                      <p className="text-xs text-[#64748B]">TAC Prefix</p>
                      <p className="mt-1 font-mono-data font-medium text-[#F8FAFC]">
                        {checkedImei.slice(0, 8)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Serial Number</p>
                      <p className="mt-1 font-mono-data font-medium text-[#F8FAFC]">
                        {checkedImei.slice(8, 14)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Check Digit</p>
                      <p className="mt-1 font-mono-data font-medium text-[#F8FAFC]">
                        {checkedImei.slice(14)}
                      </p>
                    </div>
                  </div>

                  {isValidFormat && (
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onRequestReport(checkedImei)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#60A5FA] transition-colors hover:text-[#93C5FD] whitespace-nowrap"
                      >
                        Request Full Device Report
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
