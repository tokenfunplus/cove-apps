# Browser App update fixture

`japanese-review-book-browser-v1.coveapp` contains the unmodified browser-runtime
1.0.0 source from CoveWeb commit 8374076, packed with Cove's CLI. It contains no
user records or credentials. Integration acceptance installs it, writes synthetic
questions through its UI, and imports the public 2.0.0 archive to verify migration
and data preservation. This is not the older JSON/DSL package.
