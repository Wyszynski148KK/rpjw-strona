import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import path from 'path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { findLocalImage, imageStem, isPostImageCandidate, uploadFileName } from './findLocalImage'

const uploads = 'https://www.jerzywyszynski.pl/wp-content/uploads'

describe('findLocalImage', () => {
  let root: string
  let htmlFile: string
  let otherFolder: string

  function addFile(folder: string, name: string, size = 10) {
    mkdirSync(folder, { recursive: true })
    writeFileSync(path.join(folder, name), Buffer.alloc(size))
  }

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'old-blog-'))
    htmlFile = path.join(root, 'Jak wykreślić się z rejestru dłużników_.html')
    otherFolder = path.join(root, 'Inny wpis_files')
  })

  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('dopasowuje plik z innym sufiksem rozmiaru i polskimi znakami', () => {
    const own = path.join(root, 'Jak wykreślić się z rejestru dłużników__files')
    addFile(own, 'pożyczka-1200x675.jpg')
    addFile(own, 'logo-horizonal-website.png')
    const found = findLocalImage(htmlFile, `${uploads}/2020/03/po%C5%BCyczka-scaled.jpg`)
    expect(found).toEqual({ file: path.join(own, 'pożyczka-1200x675.jpg'), fromOwnFolder: true })
  })

  it('wybiera największy pasujący plik', () => {
    const own = path.join(root, 'Jak wykreślić się z rejestru dłużników__files')
    addFile(own, 'epidemia-scaled-1-150x150.jpg', 5)
    addFile(own, 'epidemia-scaled-1-960x683.jpg', 50)
    const found = findLocalImage(htmlFile, `${uploads}/2021/06/epidemia-scaled-1.jpg`)
    expect(found?.file).toBe(path.join(own, 'epidemia-scaled-1-960x683.jpg'))
  })

  it('szuka w folderach innych wpisów, gdy brak pliku we własnym', () => {
    addFile(otherFolder, 'prawo-spadkowe-scaled-1-960x709.jpg')
    const found = findLocalImage(htmlFile, `${uploads}/2021/06/prawo-spadkowe-scaled-1.jpg`, [
      otherFolder,
    ])
    expect(found).toEqual({
      file: path.join(otherFolder, 'prawo-spadkowe-scaled-1-960x709.jpg'),
      fromOwnFolder: false,
    })
  })

  it('nie dopasowuje innego obrazka o podobnej nazwie', () => {
    addFile(otherFolder, 'sąd-kolumny-3-1200x675.jpg')
    expect(
      findLocalImage(htmlFile, `${uploads}/2020/03/sąd-kolumny-scaled.jpg`, [otherFolder]),
    ).toBeNull()
  })
})

describe('pomocnicze funkcje nazw', () => {
  it('normalizuje nazwę pliku z adresu', () => {
    expect(uploadFileName(`${uploads}/2020/03/s%C4%85d-kolumny-3-894x1024.jpg?x=1`)).toBe(
      'sąd-kolumny-3-894x1024.jpg',
    )
    expect(imageStem('sąd-kolumny-3-894x1024.jpg')).toBe('sąd-kolumny-3')
    expect(imageStem('pożyczka-scaled.jpg')).toBe('pożyczka')
  })

  it('pomija pliki niezwiązane z wpisem', () => {
    expect(isPostImageCandidate('styles.css')).toBe(false)
    expect(isPostImageCandidate('wombat.js.pobrane')).toBe(false)
    expect(isPostImageCandidate('logo-horizonal-website-retina-300x50.png')).toBe(false)
    expect(
      isPostImageCandidate('Logo_KIRP_wersja_pozioma_bez_tla_szare-e1556108887109-300x77.png'),
    ).toBe(false)
    expect(
      isPostImageCandidate(
        '90529679_127330478851667_6337436695805296640_n-e1620894662920-64x64.jpg',
      ),
    ).toBe(false)
    expect(isPostImageCandidate('epidemia-scaled-1-960x683.jpg')).toBe(true)
  })
})
