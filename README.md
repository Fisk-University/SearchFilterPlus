# SearchFilterPlus

An [Omeka S](https://omeka.org/s/) module that adds interactive filtering components to the item browse page, enabling visitors to filter search results by date range, file type, and collection (item set).

Developed by [Fisk University](https://www.fisk.edu/) for the [Rosenwald Fund Collection](https://rosenwald.fisk.edu/), a Mellon Foundation-funded digital humanities project. Designed to be reusable for any Omeka S installation.

## What it does

SearchFilterPlus adds three filters beside the list of items on your site's browse and search results pages:

- **Date range:** a slider with two handles. Visitors drag it to pick a span of years, such as 1920 to 1935.
- **File type:** checkboxes for JPEG, PNG and PDF.
- **Collection:** a checkbox for each of your item sets.

The filters work together. For example, 1920 to 1935, PDF and "Photographs" shows only PDFs in Photographs dated 1920 to 1935. A visitor's search words are kept when they use the filters.

The slider can be used with a keyboard (arrow keys, Home and End), and screen readers announce the selected years.

## Before you start

You will need:

- **Omeka S 4.** It is tested on Omeka S 4.2.1 with PHP 8.1.
- **An Omeka S administrator account,** to turn the module on.
- **A way to copy files onto your Omeka S server,** or someone who can do it for you, such as your IT department or hosting provider. Installing any Omeka S module works this way.

Your dates need to be in one of these two forms for the date filter to find them:

| Form | Example | Shown when |
|------|---------|------------|
| A single year | `1925` | 1925 is inside the chosen years |
| A span of years | `1917/1938` | Any part of 1917 to 1938 overlaps the chosen years |

Items with no date, or a date written another way (such as "circa 1925" or "March 3, 1925"), still appear normally. They just won't appear when a visitor uses the date slider.

## Step 1: Put the module on your server

1. On this page on GitHub, click the green **Code** button, then **Download ZIP**.
2. Unzip the file. You'll get a folder named `SearchFilterPlus-main`.
3. **Rename the folder to `SearchFilterPlus`** (exactly, with no `-main` on the end). Omeka S won't recognize it under any other name.
4. Copy the folder into the `modules` folder of your Omeka S installation, next to any other modules you have.

If someone else manages your server, send them the renamed folder and this sentence: *"Please copy this folder into our Omeka S `modules` folder and make sure the web server can read it."*

## Step 2: Turn it on

1. Log in to your Omeka S admin.
2. In the left menu, click **Modules**.
3. Find **Search Filter Plus** and click **Install**.

## Step 3: Choose your settings

On the **Modules** page, click **Configure** next to Search Filter Plus.

| Setting | What to choose |
|---------|----------------|
| **Date Property** | The field your items keep their dates in. For most sites this is **Dublin Core: Date** (`dcterms:date`), which is the default. |
| **Minimum Year** and **Maximum Year** | The earliest and latest years in your collection. Use the same years you enter in Step 4. |

Click **Submit** to save.

## Step 4: Show the filters on your site

Modules can't add things to your theme's pages by themselves, so this step copies a short block of text into one theme file. You don't need to understand the code; you only change the years.

**1. Find the file.** You need this file inside your theme's folder:

```
themes/YOUR-THEME/view/omeka/site/item/browse.phtml
```

If your theme doesn't have it, copy Omeka's own version into your theme first. It's at `application/view/omeka/site/item/browse.phtml` in your Omeka S folder. Create the `view/omeka/site/item` folders inside your theme if they don't exist.

**2. Paste this block.** Open the file in a plain text editor. Paste the block just above the line that starts with `<ul class="resource-list"`.

```php
<div class="search-filters-sidebar">
    <?php
    $firstYear = 1910;  // your collection's earliest year
    $lastYear  = 1950;  // your collection's latest year
    echo $this->partial('date-range-filter/common/date-range-slider.phtml', [
        'minYear' => $firstYear, 'maxYear' => $lastYear,
        'startYear' => $firstYear, 'endYear' => $lastYear,
    ]);
    echo $this->partial('file-type-filter/common/file-type-filter.phtml');
    echo $this->partial('collection-filter/common/collection-filter.phtml');
    ?>
</div>
```

**3. Change the two years.** Replace `1910` and `1950` with your collection's earliest and latest years, the same ones you chose in Step 3.

**4. Save, then open your site's browse page.** The filters appear above the list of items.

To leave a filter out, delete its `echo` line. Each filter works on its own.

The filters arrive unstyled, so they take on your theme's fonts and colors. To change how they look, see the [technical reference](docs/technical-reference.md#styling).

## If something isn't working

**The filters don't appear.**
Check that Search Filter Plus says **Active** on the Modules page, and that you saved the block in Step 4 into the theme your site actually uses (Admin → Sites → your site → Theme).

**The Modules page doesn't list Search Filter Plus, or shows an error.**
The folder name is usually the cause. It must be exactly `SearchFilterPlus`, directly inside `modules`, not `SearchFilterPlus-main` and not a folder inside another folder.

**The slider shows the wrong years.**
The slider takes its years from the two lines at the top of the block you pasted in Step 4. Change them there.

**The date slider finds nothing, or misses items.**
Open a few items and look at their dates. They need to be in the `1925` or `1917/1938` form, and in the field chosen under Date Property.

**The slider appears as plain text with no handles.**
The slider needs a small library (jQuery UI) that the module loads from the internet. If your network blocks outside websites, ask your IT department to allow `cdn.jsdelivr.net`.

**Something else.**
[Open an issue](https://github.com/Fisk-University/SearchFilterPlus/issues) and tell us what you see. The [technical reference](docs/technical-reference.md) has more detail for developers.

## For developers

The [technical reference](docs/technical-reference.md) covers how the filters change the search, the web address parameters they use, file structure, styling hooks, optional database indexes, adding more file types and debugging.

---

## License

This module is published under the [GNU General Public License, version 3 (GPLv3)](https://www.gnu.org/licenses/gpl-3.0.html). See [LICENSE](LICENSE) for the full text.

---

Built with ❤️ by [LaTaevia Berry](https://github.com/LATAEVIA) for Fisk University and HBCUs nationwide

---

## Support

- **Issues & feature requests:** [GitHub Issues](https://github.com/Fisk-University/SearchFilterPlus/issues)
- **Source code:** [GitHub Repository](https://github.com/Fisk-University/SearchFilterPlus)

