import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LiquidMetalButton } from '@/components/ui/LiquidMetalButton'
import { useI18n, LANGUAGE_OPTIONS } from '@/lib/i18n'

interface Props {
  open: boolean
  textLight: boolean
  fechar: () => void
}

/** Menu do celular: arquivo proprio para o Framer Motion nao entrar no carregamento inicial. */
export default function NavbarMenuMovel({ open, textLight, fechar }: Props) {
  const { lang, setLang, t } = useI18n()
  const languageOptions = LANGUAGE_OPTIONS
  return (
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden border-t ${textLight ? 'bg-heavy border-white/10' : 'bg-pure border-heavy/5'}`}
          >
            <div className="px-4 py-4 flex flex-col gap-1 font-sans">
              {([
                { to: '/servicos', key: 'servicos' },
                { to: '/cases',    key: 'cases'    },
                { to: '/sobre',    key: 'sobre'    },
                { to: '/blog',     key: 'blog'     },
                { to: '/contato#formulario',  key: 'contato'  },
              ] as const).map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`min-h-[44px] flex items-center px-3 rounded-lg ${textLight ? 'text-white hover:text-[#3ECF8E] hover:bg-white/10' : 'text-heavy hover:text-accent-primary hover:bg-heavy/5'}`}
                  onClick={() => fechar()}
                >
                  {t('nav', link.key)}
                </Link>
              ))}
              <LiquidMetalButton
                label={t('nav', 'ctaMobile')}
                to="/contato#formulario"
                onClick={() => fechar()}
              />
              <div className="pt-2 mt-2 border-t border-white/10">
                <label className={`block text-[10px] font-mono uppercase tracking-[0.12em] mb-2 ${textLight ? 'text-white/60' : 'text-heavy/60'}`}>
                  {t('nav', 'idioma')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {languageOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setLang(opt.value)}
                      className={`px-3 py-2 rounded-md border text-xs font-mono ${
                        lang === opt.value
                          ? 'text-white bg-white/10 border-white/25'
                          : 'text-white/75 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
  )
}
