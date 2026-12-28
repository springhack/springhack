import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, placeholder } from '@codemirror/view'
import { history, historyKeymap, defaultKeymap } from '@codemirror/commands'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { tags } from '@lezer/highlight'

const colors = HighlightStyle.define([
  { tag: tags.heading, color: '#84e5b5', fontWeight: '700' },
  { tag: tags.strong, color: '#ffd395', fontWeight: '700' },
  { tag: tags.emphasis, color: '#d8b4ff', fontStyle: 'italic' },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
  { tag: tags.link, color: '#8ccaff' },
  { tag: tags.url, color: '#84b1cd', textDecoration: 'underline' },
  { tag: tags.quote, color: '#a2bda9' },
  { tag: tags.monospace, color: '#efb292' },
  { tag: tags.processingInstruction, color: '#83cdb9' },
  { tag: tags.meta, color: '#d8b4ff' },
])

export function createSource(parent, doc, onChange, upload) {
  return new EditorView({
    parent, doc,
    extensions: [
      lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': 'Markdown 源码', spellcheck: 'false' }),
      placeholder('开始写作…'),
      history(), keymap.of([...historyKeymap, ...defaultKeymap]),
      markdown({ base: markdownLanguage }), syntaxHighlighting(colors),
      EditorView.updateListener.of(update => {
        if (update.docChanged) onChange(update.state.doc.toString())
      }),
      EditorView.domEventHandlers({
        paste(event) {
          const file = event.clipboardData?.files[0]
          if (!file?.type.startsWith('image/')) return false
          event.preventDefault()
          upload(file)
          return true
        },
      }),
    ],
  })
}
