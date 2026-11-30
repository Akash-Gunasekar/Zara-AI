package com.zara.pdfview

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** A PDF drawn with the system PdfRenderer; Android's WebView cannot show one. */
class ZaraPdfViewModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ZaraPdfView")

    View(ZaraPdfView::class) {
      Events("onLoadError")
      Prop("uri") { view: ZaraPdfView, uri: String -> view.load(uri) }
      OnViewDestroys { view: ZaraPdfView -> view.release() }
    }
  }
}
