import * as Yup from 'yup';

export const AddStuffSchema = Yup.object({
  name: Yup.string().required(),
  quantity: Yup.number().positive().required(),
  condition: Yup.string().oneOf(['excellent', 'good', 'fair', 'poor']).required(),
  owner: Yup.string().required(),
});

export const EditStuffSchema = Yup.object({
  id: Yup.number().required(),
  name: Yup.string().required(),
  quantity: Yup.number().positive().required(),
  condition: Yup.string().oneOf(['excellent', 'good', 'fair', 'poor']).required(),
  owner: Yup.string().required(),
});

export const GenerateWordCloudSchema = Yup.object({
  sourceText: Yup.string().required(),
  filterstyle: Yup.string().required(),
  bibliography: Yup.string().required(),
  language: Yup.string().required(),
  title: Yup.string().required(),
  description: Yup.string().required(),
  tags: Yup.string().required(),
  visibility: Yup.string().oneOf(['PUBLIC', 'RESTRICTED', 'PRIVATE']).required(),
  displayColorHue: Yup.number().required(),
  displayColorSat: Yup.number().required(),
  displayColorLit: Yup.number().required(),
  displayIcon: Yup.string().required(),
  owner: Yup.string().required(),
  creatorId: Yup.number().required(),
});

export const ModifyWordCloudSchema = Yup.object({
  id: Yup.number().required(),
  bibliography: Yup.string().required(),
  language: Yup.string().required(),
  title: Yup.string().required(),
  description: Yup.string().required(),
  tags: Yup.string().required(),
  editors: Yup.string(),
  displayCount: Yup.number().required(),
  visibility: Yup.string().oneOf(['PUBLIC', 'RESTRICTED', 'PRIVATE']).required(),
  displayColorHue: Yup.number().required(),
  displayColorSat: Yup.number().required(),
  displayColorLit: Yup.number().required(),
  displayIcon: Yup.string().required(),
  displayScale: Yup.number().required(),
  randomseed: Yup.number().required(),
  owner: Yup.string().required(),
  creatorId: Yup.number().required(),
});

export const OperatingOnWordsbyText = Yup.object({
  wcid: Yup.number().required(),
  words: Yup.string().required(),
  pagepath: Yup.string()
})

export const OperatingOnWordsbyValue= Yup.object({
  wcid: Yup.number().required(),
  threshold: Yup.number().required(),
})

export const OperatingOnWordsbyFilter= Yup.object({
  wcid: Yup.number().required(),
  language: Yup.string().required(),
  filterstyle: Yup.string().required()
})

export const AnnotatingWord= Yup.object({
  id: Yup.number().required(), 
  annot: Yup.string().nullable(),
})

export const AddCommentSchema = Yup.object({
  comment: Yup.string().required(),
  wordcloudId: Yup.number()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .nullable()
    .optional(),
  collectionId: Yup.number()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .nullable()
    .optional(),
  reportId: Yup.number()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .nullable()
    .optional(),
  owner: Yup.string().required(),
})

export const CreateCollectionSchema = Yup.object({
  title: Yup.string().required(),
  description: Yup.string().required(),
  wordcloudIds: Yup.array()
  .of(Yup.number().integer("Must be a whole number").required())
  .min(1, "Select at least one Territories")
  .max(10, "Select no more than 10 Territories")
  .required("Word cloud IDs are required"),
  visibility: Yup.string().oneOf(['PUBLIC', 'RESTRICTED', 'PRIVATE']).required(),
  trendingWords: Yup.string().trim().required(),
  displayIcon: Yup.string().required(),

  owner: Yup.string().required(),
  userId: Yup.number().required(),
})

export const EditCollectionSchema = Yup.object({
  id: Yup.number().required(),
  title: Yup.string().required(),
  description: Yup.string().required(),
  visibility: Yup.string().oneOf(['PUBLIC', 'RESTRICTED', 'PRIVATE']).required(),
  trendingWords: Yup.string().trim().required(),

  displayColorHue: Yup.number().required(),
  displayColorSat: Yup.number().required(),
  displayColorLit: Yup.number().required(),

  displayIcon: Yup.string().required(),
})
