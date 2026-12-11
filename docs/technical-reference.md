# SearchFilterPlus: technical reference

For developers and system administrators. To install and set up the module, start with the [README](../README.md).

## How the filters change the search

The module listens for the `api.search.query` event on the item adapter (`Module::handleFilters`). When a browse request includes filter parameters, it adds joins and conditions to Omeka's Doctrine query builder:

- **Date range:** joins the item's values for the property chosen under **Date Property** in the module settings, then keeps items whose year falls in the range. See [Date formats](#date-formats).
- **File type:** joins the item's media and keeps items with at least one media of a selected type. Results are grouped by item to avoid duplicates.
- **Collection:** joins the item's item sets and keeps items in at least one selected item set. Results are grouped by item to avoid duplicates.

Filters of different kinds combine with AND. Choices within one filter combine with OR.

Each filter form copies the page's other query parameters (search words, property searches, sort) into hidden fields, so using a filter keeps the visitor's search.

## Web address parameters

| Filter | Parameters | Example |
|--------|-----------|---------|
| Date range | `date_start`, `date_end` | `?date_start=1920&date_end=1935` |
| File type | `file_type[]` | `?file_type[]=image/jpeg&file_type[]=application/pdf` |
| Collection | `collection[]` | `?collection[]=5&collection[]=12` |

They can be combined: `?date_start=1920&date_end=1935&file_type[]=application/pdf&collection[]=5`

## Date formats

| Format | Example | Matches when |
|--------|---------|--------------|
| Single year | `1925` | The year is within the selected range |
| Year range | `1917/1938` | The item's range overlaps the selected range |

For a year range, an item matches if its start year is in the selection, its end year is in the selection, or the selection falls entirely inside the item's range.

## Settings and where the slider's years come from

The module's **Configure** page saves three settings:

| Setting | Key | Default | Used by |
|---------|-----|---------|---------|
| Minimum Year | `daterange_filter_min_year` | 1910 | The slider's lowest year |
| Maximum Year | `daterange_filter_max_year` | 1950 | The slider's highest year |
| Date Property | `daterange_filter_property` | `dcterms:date` | The date filter's search |

The slider reads Minimum Year and Maximum Year from these settings. A theme can override them by passing `minYear`, `maxYear`, `startYear` or `endYear` to the partial. `startYear` and `endYear` set where the handles start, and default to the minimum and maximum. Years from the web address are converted to whole numbers before they are printed.

## Theme partials

| Partial | Variables |
|---------|-----------|
| `date-range-filter/common/date-range-slider.phtml` | Optional: `minYear`, `maxYear`, `startYear`, `endYear` (override the settings) |
| `file-type-filter/common/file-type-filter.phtml` | None |
| `collection-filter/common/collection-filter.phtml` | None |
| `date-range-filter/common/active-filters.phtml` | `dateStart`, `dateEnd` |

The template to override in a theme is `view/omeka/site/item/browse.phtml`. Omeka's own copy is at `application/view/omeka/site/item/browse.phtml`.

### Showing the active date filter

To show a removable tag for the active date range:

```php
<?php
$query = $this->params()->fromQuery();
if (isset($query['date_start']) && isset($query['date_end'])):
    echo $this->partial('date-range-filter/common/active-filters.phtml', [
        'dateStart' => $query['date_start'],
        'dateEnd'   => $query['date_end'],
    ]);
endif;
?>
```

## Scripts

- `asset/js/date-range-slider.js` sets up the slider, its keyboard support and ARIA attributes, and submits the form when a handle is released. It uses the jQuery that Omeka S provides. If jQuery UI isn't already on the page, it loads jQuery UI 1.13.2 from `cdn.jsdelivr.net`.
- `asset/js/auto-submit.js` is not loaded by any template. The slider script handles submitting.

## Styling

The module ships no CSS, so the filters take on the theme's styles. These classes are available:

| Class | Element |
|-------|---------|
| `.date-range-filter` | Wrapper for the date range filter |
| `.date-range-inputs` | Container for the slider form |
| `.date-range-values` | The selected start and end years |
| `#date-range-slider` | The slider (jQuery UI adds `.ui-slider` classes) |
| `.file-type-filter` | Wrapper for the file type checkboxes |
| `.file-type-item` | One file type: label and checkbox |
| `.file-type-label` | A file type's text |
| `.collection-filter` | Wrapper for the collection checkboxes |
| `.collection-item` | One collection: label and checkbox |
| `.collection-label` | A collection's name |
| `.collection-count` | Empty span on item sets that have items (a hook for theme styling) |
| `.collection-status` | Empty span on item sets with no items (a hook for theme styling) |
| `.date-range-active-filters` | The active date filter display |
| `.active-filter` | One active filter tag |
| `.remove-filter` | The remove (×) link on a tag |

For an example, the [Rosenwald Fund Collection theme](https://github.com/Fisk-University/Rosenwald-Fund-Collection) styles these classes as a sidebar on wide screens and above the results on phones.

## Adding file types

The file type filter offers JPEG, PNG and PDF. To add more, edit the `$fileTypes` array in `view/file-type-filter/common/file-type-filter.phtml`:

```php
$fileTypes = [
    ['media_type' => 'image/jpeg', 'label' => 'jpeg/jpg'],
    ['media_type' => 'image/png', 'label' => 'png'],
    ['media_type' => 'application/pdf', 'label' => 'pdf'],
    ['media_type' => 'image/tiff', 'label' => 'tiff'],
    ['media_type' => 'audio/mpeg', 'label' => 'mp3'],
];
```

Edits inside the module are replaced when the module is updated. To keep them, copy the template into your theme at the same path (`view/file-type-filter/common/file-type-filter.phtml`) and edit the copy.

## Performance

The collection filter lists every item set in the installation, oldest first, and runs one count query per item set. With many item sets (50 or more), consider limiting or caching the list in a theme copy of the template.

The module works without extra indexes. For more than about 10,000 items, these can speed up filtering:

```sql
CREATE INDEX idx_media_type ON media(media_type);
CREATE INDEX idx_media_item ON media(item_id);
CREATE INDEX idx_value_property ON value(property_id, value(190));
CREATE INDEX idx_item_set_mapping ON item_item_set(item_set_id, item_id);
```

Back up the database before adding indexes.

## File structure

```
SearchFilterPlus/
├── Module.php                    Event listener, settings form handling, the three query filters
├── config/
│   ├── module.ini                Name, version, author, Omeka S compatibility
│   └── module.config.php         Services, forms, view template paths
├── src/
│   ├── DateRangeHandler.php
│   ├── Controller/Admin/IndexController.php
│   ├── Form/ConfigForm.php       The Configure page form
│   └── Service/                  Factories
├── asset/js/
│   ├── date-range-slider.js      Slider, keyboard support, form submit
│   └── auto-submit.js            Not loaded (see Scripts)
└── view/
    ├── date-range-filter/
    │   ├── admin/config-form.phtml
    │   └── common/
    │       ├── date-range-slider.phtml
    │       └── active-filters.phtml
    ├── file-type-filter/common/file-type-filter.phtml
    └── collection-filter/common/collection-filter.phtml
```

## Debugging

Turn on Omeka's log in `config/local.config.php`:

```php
'logger' => ['log' => true],
```

To see the filter query, temporarily add this at the end of `handleFilters` in `Module.php`:

```php
error_log('SearchFilterPlus query: ' . json_encode($query));
error_log('SearchFilterPlus SQL: ' . $queryBuilder->getQuery()->getSQL());
```

Remove it when done.
