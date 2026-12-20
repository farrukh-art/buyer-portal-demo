import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'

test('order, invoice and pending position',async({page})=>{
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(10)
  await expect(page.locator('.bill strong')).toHaveText(/131\s786\s₽/)
  await expect(page.getByText('Подобрано 9 из 10 позиций')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.locator('#company').click()
  await expect(page.getByRole('dialog')).toContainText('buyer@example.com')
  await page.getByRole('button',{name:'Закрыть'}).click()
  const download=page.waitForEvent('download')
  await page.getByRole('link',{name:/Скачать счёт/}).click()
  expect(readFileSync(await (await download).path())).toEqual(readFileSync('invoice-demo.pdf'))
  await page.getByRole('button',{name:/В подборе/}).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('article')).toContainText('В сумму не входит')
  await expect(page.getByRole('article')).not.toContainText('₽')
})

test('approval persists independently of payment and demo can reset',async({page})=>{
  await page.goto('/')
  await page.getByRole('button',{name:/Проверить предложение/}).click()
  await page.getByRole('button',{name:/Подтвердить 9/}).click()
  await expect(page.getByText(/Согласование сохранено/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/Согласование сохранено/)).toBeVisible()
  await expect(page.getByText('Не оплачен')).toBeVisible()
  await page.getByRole('combobox').selectOption('0')
  await expect(page.getByText('Не выставлен')).toBeVisible()
  await expect(page.getByRole('link',{name:/Скачать счёт/})).toHaveCount(0)
})

test('Swagger UI renders API contract',async({page})=>{
  await page.goto('/docs/')
  await expect(page.locator('.opblock')).toHaveCount(5)
})
