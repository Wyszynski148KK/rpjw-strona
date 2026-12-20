import {
  $createParagraphNode,
  $createRangeSelection,
  $createTextNode,
  $getRoot,
  $isElementNode,
  $setSelection,
} from '@payloadcms/richtext-lexical/lexical'
import { createHeadlessEditor } from '@payloadcms/richtext-lexical/lexical/headless'
import { $isLinkNode, LinkNode } from '@payloadcms/richtext-lexical/lexical/link'
import { ListItemNode, ListNode } from '@payloadcms/richtext-lexical/lexical/list'
import {
  BOLD_STAR,
  HEADING,
  ORDERED_LIST,
  UNORDERED_LIST,
} from '@payloadcms/richtext-lexical/lexical/markdown'
import { HeadingNode, QuoteNode } from '@payloadcms/richtext-lexical/lexical/rich-text'

import { insertMarkdown } from './insertMarkdown'
import { getRegisteredEditor, registerEditor, rememberSelection } from './registry'
import { $readSelectedText, replaceSelectedText } from './selection'

import type { SelectedText } from './selection'
import type { LexicalEditor, TextNode } from '@payloadcms/richtext-lexical/lexical'

const transformers = [HEADING, UNORDERED_LIST, ORDERED_LIST, BOLD_STAR]

function createEditor(): LexicalEditor {
  return createHeadlessEditor({
    nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode],
    onError: (error) => {
      throw error
    },
  })
}

const structure = (editor: LexicalEditor) =>
  editor
    .getEditorState()
    .read(() =>
      $getRoot()
        .getChildren()
        .map((node) => `${node.getType()}: ${node.getTextContent()}`),
    )

function select(
  editor: LexicalEditor,
  start: [textIndex: number, offset: number],
  end: [textIndex: number, offset: number],
): SelectedText | null {
  let selected: SelectedText | null = null
  editor.update(
    () => {
      const texts = $getRoot().getAllTextNodes() as TextNode[]
      const range = $createRangeSelection()
      range.anchor.set(texts[start[0]].getKey(), start[1], 'text')
      range.focus.set(texts[end[0]].getKey(), end[1], 'text')
      $setSelection(range)
      selected = $readSelectedText()
    },
    { discrete: true },
  )
  return selected
}

describe('wstawianie szkicu do edytora', () => {
  it('zamienia markdown na nagłówki, listy i akapity', () => {
    const editor = createEditor()
    editor.update(() => void $getRoot().append($createParagraphNode()), { discrete: true })
    insertMarkdown(editor, transformers, '# Wstęp\n\nAkapit **ważny**.\n\n- jeden\n- dwa')
    expect(structure(editor)).toEqual([
      'heading: Wstęp',
      'paragraph: Akapit ważny.',
      expect.stringMatching(/^list: jeden\s+dwa$/),
    ])
    editor.getEditorState().read(() => {
      const heading = $getRoot().getFirstChild()
      expect(heading?.exportJSON()).toMatchObject({ tag: 'h2' })
    })
  })

  it('dopisuje szkic na końcu, gdy edytor ma już treść', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, 'Stary tekst')
    insertMarkdown(editor, transformers, 'Nowy tekst')
    expect(structure(editor)).toEqual(['paragraph: Stary tekst', 'paragraph: Nowy tekst'])
  })
})

describe('zamiana zaznaczonego tekstu', () => {
  it('zmienia tylko zaznaczony fragment akapitu', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, 'Ala ma dużego kota.')
    const selected = select(editor, [0, 7], [0, 13])
    expect(selected?.text).toBe('dużego')
    expect(replaceSelectedText(editor, selected as unknown as SelectedText, 'małego')).toBe(true)
    expect(structure(editor)).toEqual(['paragraph: Ala ma małego kota.'])
  })

  it('zachowuje listę i nagłówek, gdy liczba akapitów się zgadza', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, '## Tytuł\n\n- pierwszy\n- drugi')
    const selected = select(editor, [0, 0], [2, 5]) as unknown as SelectedText
    expect(selected.text).toBe('Tytuł\n\npierwszy\n\ndrugi')
    expect(replaceSelectedText(editor, selected, 'Nowy\n\n1\n\n2')).toBe(true)
    expect(structure(editor)).toEqual([
      'heading: Nowy',
      expect.stringMatching(/^list: 1\s+2$/),
    ])
  })

  it('zamienia kilka akapitów na jeden', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, 'Pierwszy akapit.\n\nDrugi akapit.')
    const selected = select(editor, [0, 0], [1, 13]) as unknown as SelectedText
    expect(replaceSelectedText(editor, selected, 'Razem.')).toBe(true)
    expect(structure(editor)).toEqual(['paragraph: Razem.'])
  })

  it('nie rozszerza pogrubienia na cały poprawiony akapit', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, '**Ważne** i zwykłe')
    const selected = select(editor, [0, 0], [1, 9]) as unknown as SelectedText
    replaceSelectedText(editor, selected, 'Nowa treść')
    editor.getEditorState().read(() => {
      expect($getRoot().getAllTextNodes()[0].getFormat()).toBe(0)
    })
    expect(structure(editor)).toEqual(['paragraph: Nowa treść'])
  })

  it('odmawia zamiany, gdy tekst zmienił się w międzyczasie', () => {
    const editor = createEditor()
    insertMarkdown(editor, transformers, 'Ala ma kota.')
    const selected = select(editor, [0, 0], [0, 3]) as unknown as SelectedText
    editor.update(() => $getRoot().getAllTextNodes()[0].setTextContent('Ola ma kota.'), {
      discrete: true,
    })
    expect(replaceSelectedText(editor, selected, 'Ewa')).toBe(false)
    expect(structure(editor)).toEqual(['paragraph: Ola ma kota.'])
  })

  it('rozpoznaje link w zaznaczeniu', () => {
    const editor = createEditor()
    editor.update(
      () => {
        const link = new LinkNode('https://example.com').append($createTextNode('link'))
        $getRoot().append($createParagraphNode().append($createTextNode('tekst '), link))
      },
      { discrete: true },
    )
    expect(select(editor, [0, 0], [0, 3])?.hasLink).toBe(false)
    expect(select(editor, [0, 0], [1, 4])?.hasLink).toBe(true)
    editor.getEditorState().read(() => {
      const paragraph = $getRoot().getFirstChild()
      expect($isElementNode(paragraph) && $isLinkNode(paragraph.getLastChild())).toBe(true)
    })
  })
})

describe('rejestr edytorów', () => {
  it('pamięta zaznaczenie do czasu odmontowania edytora', () => {
    const editor = createEditor()
    const selected: SelectedText = { blocks: [], text: 'abc', hasLink: false }
    const unregister = registerEditor('content', editor, transformers)
    rememberSelection('content', editor, selected)
    expect(getRegisteredEditor('content')?.selected).toBe(selected)
    unregister()
    expect(getRegisteredEditor('content')).toBeNull()
  })
})
