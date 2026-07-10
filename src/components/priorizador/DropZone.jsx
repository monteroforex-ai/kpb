import { useRef, useState } from 'react'
import { FileText, Upload } from 'lucide-react'

const ACEPTA = '.txt,.csv,.md'

/** Arrastrar y soltar con alternativa por teclado: el área completa es un botón. */
export default function DropZone({ onText }) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const readFiles = async (fileList) => {
    const files = [...fileList].filter((f) => /\.(txt|csv|md)$/i.test(f.name))
    if (files.length === 0) {
      setError('Solo se aceptan archivos .txt, .csv o .md. Pega el texto abajo si prefieres.')
      return
    }
    setError('')
    const textos = await Promise.all(files.map((f) => f.text()))
    onText(textos.join('\n'))
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          readFiles(e.dataTransfer.files)
        }}
        className={`rounded-2xl border-2 border-dashed transition-colors ${
          dragging ? 'border-brand bg-brand/5' : 'border-hairline bg-surface'
        }`}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-3 rounded-2xl px-6 py-10 text-center"
        >
          <span
            className={`grid size-12 place-items-center rounded-xl ${
              dragging ? 'bg-brand text-on-brand' : 'bg-raised text-ink-muted'
            }`}
          >
            {dragging ? <FileText size={22} /> : <Upload size={22} />}
          </span>
          <span>
            <span className="block text-sm font-medium">
              {dragging ? 'Suelta para procesar' : 'Arrastra tus notas aquí'}
            </span>
            <span className="mt-1 block text-xs text-ink-muted">
              o pulsa para elegir archivos · .txt, .csv, .md
            </span>
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACEPTA}
          className="sr-only"
          onChange={(e) => {
            readFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {error && <p className="mt-2 text-xs text-critical">{error}</p>}
    </div>
  )
}
