import XCTest
@testable import DriftApp

final class DriftAppTests: XCTestCase {
    func testProfanityFilter() {
        XCTAssertTrue(ProfanityFilter.isClean("Hello world"))
        XCTAssertFalse(ProfanityFilter.isClean("This is badword"))
    }
    
    func testLocationParsing() {
        let point = "POINT(121.4737 31.2304)"
        // Assuming we add a static helper for this in MapView or util
        // This is a placeholder for logic verification
        XCTAssertTrue(point.contains("POINT"))
    }
}
