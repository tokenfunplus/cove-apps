# Wattline

A comparison contains two confirmed, actual consumption periods on a single meter. Days are inclusive. Daily use equals kWh divided by billed days. A zero baseline has no percentage change. The decomposition uses the previous daily rate for extra days and the new length for the rate difference. These figures describe changes in recorded consumption. They cannot identify causes, costs or future charges.

The read-only saved.review action takes an empty object and provides a selection of recent confirmed comparisons. Each content field includes the dates, readings, billed days and arithmetic. library.resume takes an empty object and returns one short summary of the latest comparison. Neither action includes meter aliases, document cells or photos. cove.local.table requires foreground review. cove.files.save starts a CSV download after review.
