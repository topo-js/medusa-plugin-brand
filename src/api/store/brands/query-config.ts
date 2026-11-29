export const defaultStoreBrandFields = [
  "id",
  "title",
  "handle",
  "description",
  "logo_url",
  "metadata",
];

// Products are not listed here: /store/products filters by brand and prices them.
export const allowedStoreBrandFields = [...defaultStoreBrandFields];

export const storeBrandQueryConfig = {
  retrieve: {
    defaults: defaultStoreBrandFields,
    allowed: allowedStoreBrandFields,
    isList: false,
  },
  list: {
    defaults: defaultStoreBrandFields,
    allowed: allowedStoreBrandFields,
    isList: true,
  },
};
