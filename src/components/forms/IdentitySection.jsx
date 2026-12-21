import { UserCheck } from 'lucide-react';
import Card from '../ui/Card';
import SearchableSelectOther from './SearchableSelectOther';

export default function IdentitySection({ fields, values, onChange, errors = {} }) {
  return (
    <Card>
      <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
        <div className="p-2 bg-navy-50 text-navy-700 rounded-xl">
          <UserCheck className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Identitas Program & Petugas</h2>
          <p className="text-xs text-slate-500">
            Lengkapi seluruh data identitas sebelum atau sesudah pengisian instrumen.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field, index) => {
          const isFullWidth = index === 0 || Boolean(field.fullWidth);
          const errorMsg = errors[field.key];
          const currentValue = values[field.key] || '';

          return (
            <div key={field.key} className={isFullWidth ? 'md:col-span-2' : ''}>
              <label
                htmlFor={`identity-${field.key}`}
                className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5"
              >
                {field.label}
                {field.required && <span className="text-rose-600 ml-1">*</span>}
              </label>

              {field.type === 'select-other' ? (
                <SearchableSelectOther
                  id={`identity-${field.key}`}
                  value={currentValue}
                  options={field.options || []}
                  placeholder={field.placeholder}
                  searchPlaceholder={field.searchPlaceholder}
                  otherPlaceholder={field.otherPlaceholder}
                  error={Boolean(errorMsg)}
                  onChange={(val) => onChange(field.key, val)}
                />
              ) : (
                <input
                  id={`identity-${field.key}`}
                  type={field.type || 'text'}
                  value={currentValue}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl transition-colors focus:outline-none focus:ring-2 ${
                    errorMsg
                      ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-slate-300 focus:ring-navy-600/25 focus:border-navy-700'
                  }`}
                />
              )}

              {errorMsg && <p className="mt-1 text-xs text-rose-600 font-medium">{errorMsg}</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
