import type { ComponentKey } from '@mistora/ui/catalog'
import { siteCatalog } from 'virtual:site-catalog'
import { bugs, homepage, license, name, repository, version } from '../../package.json'

export const packageName = name
export const packageVersion = version
export const packageLicense = license
export const installLine = `npm install ${name}`
export const repositoryUrl = repository.url.replace(/^git\+/, '').replace(/\.git$/, '')
export const adminTemplateUrl = 'https://github.com/answer-houjin-feng/mistora-admin'
export const readmeUrl = homepage
export const issuesUrl = bugs.url
export const licenseUrl = `${repositoryUrl}/blob/main/LICENSE`
export const npmUrl = `https://www.npmjs.com/package/${name}`
export const markUrl = `${import.meta.env.BASE_URL}mistora.svg`
export const homeTitle = 'Mistora UI · Vue 3 玻璃主题组件库'

const catalog = new Map<string, { key: ComponentKey; name: string; label: string }>(
  siteCatalog.map(([key, name, label]) => [key, { key, name, label }]),
)
export const findComponent = (key: string) => catalog.get(key)
export const componentInfo = (key: ComponentKey) => catalog.get(key)!
