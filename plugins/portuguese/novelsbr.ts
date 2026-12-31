import { fetchApi } from '@libs/fetch';
import { Plugin } from '@/types/plugin';
import { load as parseHTML } from 'cheerio';

class NovelsBR implements Plugin.PluginBase {
  id = 'novelsbr';
  name = 'Novels BR';
  icon = 'src/pt-br/novelsbr/icon.png';
  site = 'https://novels-br.com/';
  version = '1.0.0';

  // PASSO 1: a lista
  async popularNovels(page: number): Promise<Plugin.NovelItem[]> {
    const url = this.site + 'novels?page=' + (page - 1);
    const html = await fetchApi(url).then(r => r.text());
    const $ = parseHTML(html);
    const novels: Plugin.NovelItem[] = [];

    $('.card').each((i, el) => {
      const name = $(el).find('.card-title').text().trim();
      const link = $(el).find('.custom-link').attr('href');
      const cover = $(el).find('img').attr('src');
      if (name && link) {
        novels.push({ name, cover, path: link.slice(1) });
      }
    });
    return novels;
  }

  // PASSO 2: a página da novel (depois)
  async parseNovel(novelPath: string): Promise<Plugin.SourceNovel> {
    return { path: novelPath, name: 'Em construção', chapters: [] };
  }

  // PASSO 3: o capítulo (depois)
  async parseChapter(chapterPath: string): Promise<string> {
    return 'Em construção';
  }

  // PASSO 4: a pesquisa (depois)
  async searchNovels(
    searchTerm: string,
    page: number,
  ): Promise<Plugin.NovelItem[]> {
    return [];
  }
}

export default new NovelsBR();
